import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { safeExecFile } from '../utils/safeExec.js';
import type { ParsedGitHubUrl } from '../utils/urlValidator.js';
import { getRepoClonePath, saveRepositoryAnalysis } from './repoCache.js';
import { analyzeDependencies, deriveModuleId, detectLanguageFromPath } from './dependencyAnalyzer.js';
import type {
  BranchInfo,
  CommitDetailResponse,
  CommitRecord,
  FileChangeStat,
  FileDiffItem,
  FileTreeNode,
  LanguageStat,
  RepositoryAnalysis,
} from '../../../shared/types.js';

export class RepoAnalysisError extends Error {
  constructor(
    message: string,
    public readonly code: 'INVALID_URL' | 'INACCESSIBLE' | 'EMPTY_REPO' | 'OVERSIZED' | 'TIMEOUT' | 'GIT_ERROR',
    public readonly httpStatus = 400
  ) {
    super(message);
    this.name = 'RepoAnalysisError';
  }
}

export type ProgressCallback = (stage: string, progress: number) => void;

interface GitHubRepoMetadata {
  sizeKb?: number;
  defaultBranch?: string;
  description?: string;
  private?: boolean;
}

async function fetchGitHubMetadata(owner: string, repo: string): Promise<GitHubRepoMetadata | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'RepoMind-Analyzer/1.0',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.status === 404 || res.status === 403) {
      if (res.status === 404) {
        throw new RepoAnalysisError(
          'Repository not found or is private (HTTP 404). Only public GitHub repositories are supported.',
          'INACCESSIBLE',
          404
        );
      }
      return null;
    }
    if (!res.ok) return null;
    const data = (await res.json()) as {
      size?: number;
      default_branch?: string;
      description?: string;
      private?: boolean;
    };
    return {
      sizeKb: data.size,
      defaultBranch: data.default_branch,
      description: data.description || '',
      private: data.private,
    };
  } catch (err) {
    if (err instanceof RepoAnalysisError) throw err;
    return null;
  }
}

async function getDirSizeMb(dir: string): Promise<number> {
  let bytes = 0;
  async function walk(current: string) {
    const entries = await fs.readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === '.git') continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else {
        const st = await fs.lstat(full);
        bytes += st.size;
      }
    }
  }
  await walk(dir);
  return Math.round((bytes / (1024 * 1024)) * 100) / 100;
}

const NON_CODE_LANGUAGES = new Set(['JSON', 'Markdown', 'YAML', 'HTML', 'CSS', 'Other']);
const LOCKFILE_NAMES = new Set(['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'composer.lock', 'poetry.lock']);

async function listTrackedFiles(repoPath: string): Promise<{ files: string[]; languages: LanguageStat[]; tree: FileTreeNode[] }> {
  const { stdout } = await safeExecFile('git', ['ls-files', '-z'], {
    cwd: repoPath,
    timeoutMs: config.gitCmdTimeoutMs,
  });
  const rawFiles = stdout.split('\0').filter(Boolean).map(f => f.replace(/\\/g, '/'));
  const langAgg = new Map<string, { files: number; bytes: number }>();

  const rootChildren: FileTreeNode[] = [];
  const dirCache = new Map<string, FileTreeNode>();

  function getOrCreateDir(dirPath: string): FileTreeNode[] {
    if (!dirPath || dirPath === '.') return rootChildren;
    const cached = dirCache.get(dirPath);
    if (cached) return cached.children!;
    const parts = dirPath.split('/');
    const parentPath = parts.slice(0, -1).join('/');
    const parentChildren = getOrCreateDir(parentPath);
    const node: FileTreeNode = {
      name: parts[parts.length - 1],
      path: dirPath,
      type: 'dir',
      children: [],
    };
    parentChildren.push(node);
    dirCache.set(dirPath, node);
    return node.children!;
  }

  let totalBytes = 0;
  for (const rel of rawFiles) {
    const lang = detectLanguageFromPath(rel);
    let size = 0;
    try {
      const st = await fs.lstat(path.join(repoPath, rel));
      size = st.size;
    } catch {
      size = 0;
    }
    totalBytes += size;
    const baseName = path.posix.basename(rel);
    if (lang !== 'Other' && !LOCKFILE_NAMES.has(baseName)) {
      const cur = langAgg.get(lang) || { files: 0, bytes: 0 };
      cur.files++;
      cur.bytes += size;
      langAgg.set(lang, cur);
    }

    const dir = path.posix.dirname(rel);
    const parentArr = getOrCreateDir(dir === '.' ? '' : dir);
    parentArr.push({
      name: path.posix.basename(rel),
      path: rel,
      type: 'file',
      size,
      language: lang,
    });
  }

  function sortTree(nodes: FileTreeNode[]) {
    nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    for (const n of nodes) {
      if (n.children) sortTree(n.children);
    }
  }
  sortTree(rootChildren);

  const langDenominator = [...langAgg.values()].reduce((acc, x) => acc + Math.max(x.bytes, 1), 0) || 1;
  const languages: LanguageStat[] = [...langAgg.entries()]
    .map(([language, v]) => ({
      language,
      files: v.files,
      bytes: v.bytes,
      percentage: Math.round((Math.max(v.bytes, 1) / langDenominator) * 1000) / 10,
    }))
    .sort((a, b) => b.bytes - a.bytes);

  void totalBytes;
  return { files: rawFiles, languages, tree: rootChildren };
}

/**
 * Assigns clean DAG lane indices to commits while keeping merge parents intact.
 */
function assignDagLanes(commits: CommitRecord[], defaultBranch: string): void {
  const byHash = new Map(commits.map(c => [c.hash, c]));
  const activeLanes: Array<string | null> = [];
  const laneOfHash = new Map<string, number>();

  for (const commit of commits) {
    let lane = laneOfHash.get(commit.hash);
    if (lane === undefined) {
      if (commit.primaryBranch === defaultBranch && !activeLanes[0]) {
        lane = 0;
      } else {
        const emptyIdx = activeLanes.findIndex((x, idx) => idx > 0 && x === null);
        lane = emptyIdx !== -1 ? emptyIdx : Math.max(commit.primaryBranch === defaultBranch ? 0 : 1, activeLanes.length);
      }
      activeLanes[lane] = commit.hash;
      laneOfHash.set(commit.hash, lane);
    }
    commit.lane = lane;

    // Release current lane slot, then reserve slots for parents
    activeLanes[lane] = null;
    commit.parents.forEach((parentHash, pIdx) => {
      if (!byHash.has(parentHash)) return;
      if (pIdx === 0 && !laneOfHash.has(parentHash)) {
        laneOfHash.set(parentHash, lane!);
        activeLanes[lane!] = parentHash;
      } else if (!laneOfHash.has(parentHash)) {
        const freeIdx = activeLanes.findIndex((x, idx) => idx > 0 && x === null);
        const newLane = freeIdx !== -1 ? freeIdx : activeLanes.length;
        laneOfHash.set(parentHash, newLane);
        activeLanes[newLane] = parentHash;
      }
    });
  }
}

export async function cloneAndAnalyzeRepository(
  parsed: ParsedGitHubUrl,
  onProgress?: ProgressCallback
): Promise<RepositoryAnalysis> {
  onProgress?.('Validating repository & checking GitHub metadata...', 10);

  const ghMeta = await fetchGitHubMetadata(parsed.owner, parsed.repo);
  if (ghMeta?.private) {
    throw new RepoAnalysisError('Repository is private. Only public GitHub repositories are allowed.', 'INACCESSIBLE', 403);
  }
  if (ghMeta?.sizeKb && ghMeta.sizeKb / 1024 > config.limits.maxRepoSizeMb) {
    throw new RepoAnalysisError(
      `Repository size (${(ghMeta.sizeKb / 1024).toFixed(1)} MB) exceeds the ${config.limits.maxRepoSizeMb} MB evaluation limit.`,
      'OVERSIZED',
      413
    );
  }

  const repoPath = getRepoClonePath(parsed.repoId);
  await fs.rm(repoPath, { recursive: true, force: true });
  await fs.mkdir(path.dirname(repoPath), { recursive: true });

  onProgress?.('Cloning public Git repository...', 25);
  try {
    // Full history clone with no checkout first? Standard clone fetches all branches & commits cleanly so merge commits and branches work reliably.
    await safeExecFile(
      'git',
      ['clone', '--no-single-branch', parsed.cloneUrl, repoPath],
      { timeoutMs: config.gitCloneTimeoutMs }
    );
  } catch (err) {
    await fs.rm(repoPath, { recursive: true, force: true });
    const msg = err instanceof Error ? err.message : String(err);
    if (/timed out|ETIMEDOUT/i.test(msg)) {
      throw new RepoAnalysisError('Git clone timed out. Repository may be too large or network unavailable.', 'TIMEOUT', 504);
    }
    if (/not found|404|Repository not found|Authentication failed|could not read Username/i.test(msg)) {
      throw new RepoAnalysisError(
        'Unable to access repository. It may be private, deleted, or nonexistent.',
        'INACCESSIBLE',
        404
      );
    }
    throw new RepoAnalysisError(`Git clone failed: ${msg}`, 'GIT_ERROR', 502);
  }

  try {
    // Check working tree size limit
    const sizeMb = await getDirSizeMb(repoPath);
    if (sizeMb > config.limits.maxRepoSizeMb) {
      await fs.rm(repoPath, { recursive: true, force: true });
      throw new RepoAnalysisError(
        `Cloned repository size (${sizeMb.toFixed(1)} MB) exceeds the ${config.limits.maxRepoSizeMb} MB evaluation limit.`,
        'OVERSIZED',
        413
      );
    }

    onProgress?.('Inspecting branches & default ref...', 40);

    // Determine default branch
    let defaultBranch = parsed.requestedBranch || ghMeta?.defaultBranch || '';
    if (!defaultBranch) {
      try {
        const sym = await safeExecFile('git', ['symbolic-ref', 'refs/remotes/origin/HEAD'], {
          cwd: repoPath,
          timeoutMs: config.gitCmdTimeoutMs,
        });
        defaultBranch = sym.stdout.trim().replace(/^refs\/remotes\/origin\//, '');
      } catch {
        // fallback below
      }
    }

    // List remote branches
    const refsRes = await safeExecFile(
      'git',
      [
        'for-each-ref',
        '--sort=-committerdate',
        '--format=%(refname:short)%09%(objectname)%09%(committerdate:iso8601)',
        'refs/remotes/origin',
      ],
      { cwd: repoPath, timeoutMs: config.gitCmdTimeoutMs }
    );

    const allRemoteBranches = refsRes.stdout
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const [rawName, tipHash, lastCommitDate] = line.split('\t');
        const name = rawName.replace(/^origin\/?/, '');
        return { rawName, name, tipHash, lastCommitDate };
      })
      .filter(b => b.name && b.name !== 'HEAD' && b.name !== 'origin' && !b.rawName.endsWith('/HEAD'));

    if (allRemoteBranches.length === 0) {
      throw new RepoAnalysisError('Repository is empty (0 branches / 0 commits).', 'EMPTY_REPO', 422);
    }

    if (!defaultBranch || !allRemoteBranches.some(b => b.name === defaultBranch)) {
      defaultBranch =
        allRemoteBranches.find(b => b.name === 'main' || b.name === 'master')?.name ||
        allRemoteBranches[0].name;
    }

    // Checkout default branch cleanly if requestedBranch differs
    try {
      await safeExecFile('git', ['checkout', '-q', defaultBranch], {
        cwd: repoPath,
        timeoutMs: config.gitCmdTimeoutMs,
      });
    } catch {
      // default already checked out
    }

    const truncationReasons: string[] = [];
    const branchesTotal = allRemoteBranches.length;
    // Ensure defaultBranch is always first, then up to maxBranches - 1 others
    const orderedBranches = [
      ...allRemoteBranches.filter(b => b.name === defaultBranch),
      ...allRemoteBranches.filter(b => b.name !== defaultBranch),
    ];
    const selectedBranches = orderedBranches.slice(0, config.limits.maxBranches);
    if (branchesTotal > config.limits.maxBranches) {
      truncationReasons.push(
        `Analyzed ${selectedBranches.length} of ${branchesTotal} branches (limit: ${config.limits.maxBranches} branches).`
      );
    }

    // Check which branches are merged into default branch
    let mergedSet = new Set<string>([defaultBranch]);
    try {
      const mergedRes = await safeExecFile(
        'git',
        ['branch', '-r', '--merged', `origin/${defaultBranch}`],
        { cwd: repoPath, timeoutMs: config.gitCmdTimeoutMs }
      );
      mergedSet = new Set(
        mergedRes.stdout
          .split(/\r?\n/)
          .map(s => s.trim().replace(/^origin\//, ''))
          .filter(Boolean)
      );
    } catch {
      // keep default
    }

    onProgress?.('Collecting commit history & merge-parent DAG...', 55);

    // Collect commit hashes per selected branch up to maxCommitsPerBranch, preserving branch ownership
    const branchToCommits = new Map<string, string[]>();
    const commitToBranches = new Map<string, string[]>();
    let commitsOmitted = false;

    for (const b of selectedBranches) {
      const countRes = await safeExecFile(
        'git',
        ['rev-list', '--count', b.rawName],
        { cwd: repoPath, timeoutMs: config.gitCmdTimeoutMs }
      );
      const totalInBranch = Number(countRes.stdout.trim()) || 0;
      if (totalInBranch > config.limits.maxCommitsPerBranch) {
        commitsOmitted = true;
      }

      const revRes = await safeExecFile(
        'git',
        ['rev-list', '--max-count', String(config.limits.maxCommitsPerBranch), b.rawName],
        { cwd: repoPath, timeoutMs: config.gitCmdTimeoutMs }
      );
      const hashes = revRes.stdout.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      branchToCommits.set(b.name, hashes);
      for (const h of hashes) {
        const list = commitToBranches.get(h) || [];
        if (!list.includes(b.name)) list.push(b.name);
        commitToBranches.set(h, list);
      }
    }

    if (commitsOmitted) {
      truncationReasons.push(
        `Some branches exceed ${config.limits.maxCommitsPerBranch} commits; capped at ${config.limits.maxCommitsPerBranch} commits per branch.`
      );
    }

    const uniqueHashes = [...commitToBranches.keys()];
    if (uniqueHashes.length === 0) {
      throw new RepoAnalysisError('Repository contains 0 reachable commits.', 'EMPTY_REPO', 422);
    }

    // Collect detailed commit metadata + parents + numstat in batched git log calls for speed & accuracy
    // Use unique record delimiter to avoid collisions with commit messages
    const REC_DELIM = '<<<RM_COMMIT>>>';
    const FIELD_DELIM = '<<<RM_FIELD>>>';
    const refArgs = selectedBranches.map(b => b.rawName);

    // We pass --topo-order and --parents and --numstat across selected refs
    // To stay strictly within selected commits, filter output by uniqueHashes set
    const uniqueSet = new Set(uniqueHashes);
    const logFormat = `${REC_DELIM}%H${FIELD_DELIM}%P${FIELD_DELIM}%an${FIELD_DELIM}%ae${FIELD_DELIM}%aI${FIELD_DELIM}%at${FIELD_DELIM}%s${FIELD_DELIM}%b${FIELD_DELIM}`;

    const logRes = await safeExecFile(
      'git',
      [
        'log',
        '--topo-order',
        '--parents',
        '--numstat',
        '-m',
        '--first-parent',
        `--max-count=${Math.max(uniqueHashes.length * 2, config.limits.maxCommitsPerBranch * selectedBranches.length)}`,
        `--format=${logFormat}`,
        ...refArgs,
      ],
      { cwd: repoPath, timeoutMs: config.gitCmdTimeoutMs, maxBuffer: 50 * 1024 * 1024 }
    );

    // Note: `--first-parent` with `-m` ensures merge commits show numstat against first parent instead of duplicating entries;
    // Wait: `--first-parent` skips side-branch commits in `git log`! Let's NOT pass `--first-parent`!
    // Instead, run `git log --topo-order --parents --numstat` without `--first-parent` and parse the first numstat block per commit hash (merge commits without `-m` omit numstat, with `-m` emit one block per parent — deduplicating by hash gives parent 1's diff stats AND keeps all side-branch commits!).
    void logRes;

    const fullLogRes = await safeExecFile(
      'git',
      [
        'log',
        '--topo-order',
        '--parents',
        '--numstat',
        '-m',
        `--max-count=${uniqueHashes.length + 50}`,
        `--format=${logFormat}`,
        ...refArgs,
      ],
      { cwd: repoPath, timeoutMs: config.gitCmdTimeoutMs, maxBuffer: 60 * 1024 * 1024 }
    );

    const commitsMap = new Map<string, CommitRecord>();
    const rawRecords = fullLogRes.stdout.split(REC_DELIM).filter(Boolean);

    for (const block of rawRecords) {
      const parts = block.split(FIELD_DELIM);
      if (parts.length < 8) continue;
      const hash = parts[0].trim();
      if (!uniqueSet.has(hash)) continue;
      // With `-m`, merge commits emit multiple blocks (one per parent). Keep the first block (vs first parent) for stats.
      if (commitsMap.has(hash)) continue;

      const parents = parts[1].trim().split(/\s+/).filter(Boolean);
      const authorName = parts[2].trim() || 'Unknown';
      const authorEmail = parts[3].trim() || '';
      const date = parts[4].trim();
      const timestamp = Number(parts[5].trim()) || 0;
      const subject = parts[6].trim();
      const body = parts[7].trim();
      const message = body ? `${subject}\n\n${body}` : subject;
      const numstatRaw = parts.slice(8).join(FIELD_DELIM);

      const files: FileChangeStat[] = [];
      let totalAdditions = 0;
      let totalDeletions = 0;

      for (const line of numstatRaw.split(/\r?\n/)) {
        const m = /^(\d+|-)\t(\d+|-)\t(.+)$/.exec(line.trim());
        if (!m) continue;
        const additions = m[1] === '-' ? 0 : Number(m[1]);
        const deletions = m[2] === '-' ? 0 : Number(m[2]);
        const filePath = m[3].replace(/\\/g, '/');
        totalAdditions += additions;
        totalDeletions += deletions;
        files.push({
          path: filePath,
          additions,
          deletions,
          status: 'M',
          moduleId: deriveModuleId(filePath),
        });
      }

      const branches = commitToBranches.get(hash) || [defaultBranch];
      // Prefer a non-default branch if this commit is uniquely or primarily on a side branch
      const sideBranches = branches.filter(b => b !== defaultBranch);
      const primaryBranch =
        parents.length > 1 && branches.includes(defaultBranch)
          ? defaultBranch
          : sideBranches.length > 0 && !branches.includes(defaultBranch)
            ? sideBranches[0]
            : branches.includes(defaultBranch)
              ? defaultBranch
              : branches[0];

      // Try to detect mergedFromBranch from second parent's branches or commit message
      let mergedFromBranch: string | undefined;
      if (parents.length > 1) {
        const p2Branches = commitToBranches.get(parents[1]) || [];
        mergedFromBranch = p2Branches.find(b => b !== primaryBranch) || undefined;
        if (!mergedFromBranch) {
          const msgMatch = /(?:Merge (?:pull request #\d+ from|branch) ['"]?([^\s'"]+))/i.exec(subject);
          if (msgMatch) mergedFromBranch = msgMatch[1];
        }
      }

      commitsMap.set(hash, {
        hash,
        shortHash: hash.slice(0, 7),
        parents,
        isMerge: parents.length > 1,
        mergedFromBranch,
        authorName,
        authorEmail,
        date,
        timestamp,
        message,
        subject,
        body,
        branches,
        primaryBranch,
        lane: 0,
        files,
        totalAdditions,
        totalDeletions,
      });
    }

    const commits = [...commitsMap.values()].sort((a, b) => b.timestamp - a.timestamp);
    assignDagLanes(commits, defaultBranch);

    const branches: BranchInfo[] = selectedBranches.map(b => ({
      name: b.name,
      tipHash: b.tipHash,
      isDefault: b.name === defaultBranch,
      isMerged: mergedSet.has(b.name),
      commitCount: (branchToCommits.get(b.name) || []).length,
      lastCommitDate: b.lastCommitDate,
    }));

    onProgress?.('Extracting source files & language statistics...', 70);
    const { files: trackedFiles, languages, tree: fileTree } = await listTrackedFiles(repoPath);

    onProgress?.('Analyzing source imports & module dependencies...', 85);
    const dependencies = await analyzeDependencies(repoPath, trackedFiles, defaultBranch);

    const contributorsSet = new Set(commits.map(c => c.authorName));
    const codeLanguages = languages.filter(l => !NON_CODE_LANGUAGES.has(l.language));
    const primaryLanguage = codeLanguages[0]?.language || languages[0]?.language || 'Unknown';

    const analysis: RepositoryAnalysis = {
      id: parsed.repoId,
      name: `${parsed.owner}/${parsed.repo}`,
      owner: parsed.owner,
      repoName: parsed.repo,
      url: parsed.canonicalUrl,
      description: ghMeta?.description || '',
      defaultBranch,
      primaryLanguage,
      languages,
      sizeMb,
      analyzedAt: new Date().toISOString(),
      status: truncationReasons.length > 0 ? 'partial' : 'ready',
      limits: config.limits,
      truncation: {
        isTruncated: truncationReasons.length > 0,
        branchesTotal,
        branchesAnalyzed: selectedBranches.length,
        commitsOmitted,
        reasons: truncationReasons,
      },
      stats: {
        totalCommits: commits.length,
        totalBranches: branches.length,
        totalContributors: contributorsSet.size,
        totalFiles: trackedFiles.length,
        totalModules: dependencies.modules.length,
        mergeCommits: commits.filter(c => c.isMerge).length,
      },
      branches,
      commits,
      dependencies,
      fileTree,
    };

    onProgress?.('Saving analysis cache...', 96);
    await saveRepositoryAnalysis(analysis);
    onProgress?.('Analysis complete', 100);
    return analysis;
  } catch (err) {
    if (err instanceof RepoAnalysisError) throw err;
    throw new RepoAnalysisError(
      err instanceof Error ? err.message : 'Unexpected failure during repository analysis',
      'GIT_ERROR',
      500
    );
  }
}

export async function getCommitDiffDetails(
  repo: RepositoryAnalysis,
  hash: string
): Promise<CommitDetailResponse> {
  const commit = repo.commits.find(c => c.hash === hash || c.shortHash === hash);
  if (!commit) {
    throw new RepoAnalysisError(`Commit ${hash} not found in analyzed repository.`, 'INACCESSIBLE', 404);
  }

  const repoPath = getRepoClonePath(repo.id);
  let diffStdout = '';
  let diffTruncated = false;
  const omittedFiles: string[] = [];

  try {
    // Use first-parent diff for merge commits so real merge diffs display cleanly
    const diffArgs = commit.parents.length > 0
      ? ['diff', '--unified=3', `${commit.parents[0]}..${commit.hash}`]
      : ['show', '--format=', '--unified=3', commit.hash];

    const res = await safeExecFile('git', diffArgs, {
      cwd: repoPath,
      timeoutMs: config.gitCmdTimeoutMs,
      maxBuffer: 15 * 1024 * 1024,
    });
    diffStdout = res.stdout;
  } catch {
    diffStdout = '';
  }

  // Split unified diff per file
  const fileDiffMap = new Map<string, string>();
  const diffChunks = diffStdout.split(/^diff --git /m).filter(Boolean);
  for (const chunk of diffChunks) {
    const firstLineEnd = chunk.indexOf('\n');
    const header = firstLineEnd === -1 ? chunk : chunk.slice(0, firstLineEnd);
    const match = /a\/(.+?)\s+b\/(.+)$/.exec(header);
    const filePath = (match ? match[2] : '').trim().replace(/\\/g, '/');
    if (filePath) {
      const body = firstLineEnd === -1 ? '' : chunk.slice(firstLineEnd + 1);
      const maxPerFile = 12_000;
      if (body.length > maxPerFile) {
        diffTruncated = true;
        fileDiffMap.set(filePath, body.slice(0, maxPerFile) + '\n... [diff truncated at 12 KB for readability]');
      } else {
        fileDiffMap.set(filePath, body);
      }
    }
  }

  const files: FileDiffItem[] = commit.files.slice(0, 60).map(f => {
    const d = fileDiffMap.get(f.path);
    return {
      ...f,
      diff: d || '(Binary file, empty diff, or diff unavailable)',
      truncated: d ? d.includes('[diff truncated') : false,
    };
  });

  if (commit.files.length > 60) {
    diffTruncated = true;
    commit.files.slice(60).forEach(f => omittedFiles.push(f.path));
  }

  return {
    commit,
    files,
    diffTruncated,
    omittedFiles,
  };
}
