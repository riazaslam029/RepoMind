import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import type {
  CommitExplanation,
  RepositoryAnalysis,
  RepositorySummaryItem,
} from '../../../shared/types.js';

export async function ensureDataDirs(): Promise<void> {
  await fs.mkdir(config.reposDir, { recursive: true });
  await fs.mkdir(config.cacheDir, { recursive: true });
}

function validateSafeId(repoId: string): string {
  if (!/^[a-zA-Z0-9_-]+$/.test(repoId)) {
    throw new Error('Invalid repository identifier');
  }
  return repoId;
}

export function getRepoClonePath(repoId: string): string {
  const safeId = validateSafeId(repoId);
  const resolved = path.resolve(config.reposDir, safeId);
  if (!resolved.startsWith(config.reposDir)) {
    throw new Error('Path traversal rejected');
  }
  return resolved;
}

function getCacheFilePath(repoId: string): string {
  const safeId = validateSafeId(repoId);
  const resolved = path.resolve(config.cacheDir, `${safeId}.json`);
  if (!resolved.startsWith(config.cacheDir)) {
    throw new Error('Path traversal rejected');
  }
  return resolved;
}

function getExplanationsFilePath(repoId: string): string {
  const safeId = validateSafeId(repoId);
  return path.resolve(config.cacheDir, `${safeId}.explanations.json`);
}

const memoryCache = new Map<string, RepositoryAnalysis>();

export async function saveRepositoryAnalysis(analysis: RepositoryAnalysis): Promise<void> {
  await ensureDataDirs();
  memoryCache.set(analysis.id, analysis);
  await fs.writeFile(getCacheFilePath(analysis.id), JSON.stringify(analysis, null, 2), 'utf8');
}

export async function loadRepositoryAnalysis(repoId: string): Promise<RepositoryAnalysis | null> {
  const safeId = validateSafeId(repoId);
  const mem = memoryCache.get(safeId);
  if (mem) return mem;

  try {
    const raw = await fs.readFile(getCacheFilePath(safeId), 'utf8');
    const parsed = JSON.parse(raw) as RepositoryAnalysis;
    memoryCache.set(safeId, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function listCachedRepositories(): Promise<RepositorySummaryItem[]> {
  await ensureDataDirs();
  const files = await fs.readdir(config.cacheDir);
  const items: RepositorySummaryItem[] = [];

  for (const file of files) {
    if (!file.endsWith('.json') || file.endsWith('.explanations.json')) continue;
    const id = file.replace(/\.json$/, '');
    const repo = await loadRepositoryAnalysis(id);
    if (!repo) continue;
    items.push({
      id: repo.id,
      name: repo.name,
      url: repo.url,
      defaultBranch: repo.defaultBranch,
      primaryLanguage: repo.primaryLanguage,
      analyzedAt: repo.analyzedAt,
      totalCommits: repo.stats.totalCommits,
      totalBranches: repo.stats.totalBranches,
      totalModules: repo.stats.totalModules,
      sizeMb: repo.sizeMb,
    });
  }

  return items.sort((a, b) => b.analyzedAt.localeCompare(a.analyzedAt));
}

export async function deleteRepositoryData(repoId: string): Promise<void> {
  const safeId = validateSafeId(repoId);
  memoryCache.delete(safeId);
  await fs.rm(getCacheFilePath(safeId), { force: true });
  await fs.rm(getExplanationsFilePath(safeId), { force: true });
  await fs.rm(getRepoClonePath(safeId), { recursive: true, force: true });
}

export async function getCachedCommitExplanation(
  repoId: string,
  cacheKey: string
): Promise<CommitExplanation | null> {
  try {
    const raw = await fs.readFile(getExplanationsFilePath(repoId), 'utf8');
    const map = JSON.parse(raw) as Record<string, CommitExplanation>;
    return map[cacheKey] || null;
  } catch {
    return null;
  }
}

export async function saveCachedCommitExplanation(
  repoId: string,
  cacheKey: string,
  explanation: CommitExplanation
): Promise<void> {
  await ensureDataDirs();
  let map: Record<string, CommitExplanation> = {};
  try {
    const raw = await fs.readFile(getExplanationsFilePath(repoId), 'utf8');
    map = JSON.parse(raw) as Record<string, CommitExplanation>;
  } catch {
    // new cache file
  }
  map[cacheKey] = explanation;
  await fs.writeFile(getExplanationsFilePath(repoId), JSON.stringify(map, null, 2), 'utf8');
}

/**
 * Safely resolves a relative repository path inside a cloned repo without allowing traversal.
 */
export async function resolvePathWithinRoot(rootPath: string, relativePath: string): Promise<string> {
  const repoRoot = path.resolve(rootPath);
  const cleaned = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const full = path.resolve(repoRoot, cleaned);
  const relativeToRepo = path.relative(repoRoot, full);
  if (
    relativeToRepo === '..' ||
    relativeToRepo.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativeToRepo)
  ) {
    throw new Error('Unsafe file path rejected');
  }

  const [realRepoRoot, realFilePath] = await Promise.all([
    fs.realpath(repoRoot),
    fs.realpath(full),
  ]);
  const realRelativeToRepo = path.relative(realRepoRoot, realFilePath);
  if (
    realRelativeToRepo === '..' ||
    realRelativeToRepo.startsWith(`..${path.sep}`) ||
    path.isAbsolute(realRelativeToRepo)
  ) {
    throw new Error('Repository symlink escapes the clone');
  }

  return realFilePath;
}

export async function resolveRepoFilePath(repoId: string, relativePath: string): Promise<string> {
  return resolvePathWithinRoot(getRepoClonePath(repoId), relativePath);
}
