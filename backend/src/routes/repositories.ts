import { Router, type Request, type Response } from 'express';
import fs from 'node:fs/promises';
import { EventEmitter } from 'node:events';
import crypto from 'node:crypto';
import { z } from 'zod';
import { config } from '../config.js';
import { UrlValidationError, validateGitHubUrl } from '../utils/urlValidator.js';
import {
  deleteRepositoryData,
  listCachedRepositories,
  loadRepositoryAnalysis,
  resolveRepoFilePath,
} from '../services/repoCache.js';
import {
  cloneAndAnalyzeRepository,
  getCommitDiffDetails,
  RepoAnalysisError,
} from '../services/gitAnalyzer.js';
import {
  answerRepositoryQuestion,
  enrichImpactWithAI,
  explainCommit,
  explainModuleWithAI,
  summarizeCommitRange,
} from '../services/aiService.js';
import { buildOnboardingPath } from '../services/onboardingService.js';
import { analyzeChangeImpact } from '../services/impactAnalyzer.js';
import { computeAnalytics } from '../services/analyticsService.js';
import type { AnalysisJobStatus } from '../../../shared/types.js';

export const repoRouter = Router();

const jobs = new Map<string, AnalysisJobStatus>();
const jobEvents = new EventEmitter();
jobEvents.setMaxListeners(100);

function emitJobUpdate(job: AnalysisJobStatus) {
  jobs.set(job.jobId, job);
  jobEvents.emit(job.jobId, job);
}

const analyzeSchema = z.object({
  repoUrl: z.string().min(1),
  forceRefresh: z.boolean().optional(),
});

repoRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const items = await listCachedRepositories();
    res.json({ repositories: items });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to list repositories' });
  }
});

repoRouter.post('/analyze', async (req: Request, res: Response) => {
  const parsedBody = analyzeSchema.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: 'Invalid request payload. Expected { repoUrl: string }.', code: 'INVALID_URL' });
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = validateGitHubUrl(parsedBody.data.repoUrl);
  } catch (err) {
    const msg = err instanceof UrlValidationError ? err.message : 'Invalid GitHub URL.';
    res.status(400).json({ error: msg, code: 'INVALID_URL' });
    return;
  }

  if (!parsedBody.data.forceRefresh) {
    const cached = await loadRepositoryAnalysis(parsedUrl.repoId);
    if (cached) {
      const jobId = crypto.randomUUID();
      const completedJob: AnalysisJobStatus = {
        jobId,
        repoUrl: parsedUrl.canonicalUrl,
        repoId: cached.id,
        stage: 'Loaded from local analysis cache',
        progress: 100,
        status: 'completed',
      };
      jobs.set(jobId, completedJob);
      res.status(200).json({ job: completedJob, repository: cached });
      return;
    }
  }

  const jobId = crypto.randomUUID();
  const initialJob: AnalysisJobStatus = {
    jobId,
    repoUrl: parsedUrl.canonicalUrl,
    repoId: parsedUrl.repoId,
    stage: 'Queued for repository analysis...',
    progress: 5,
    status: 'running',
  };
  emitJobUpdate(initialJob);

  // Run analysis asynchronously while client tracks via SSE or polling
  void (async () => {
    try {
      const analysis = await cloneAndAnalyzeRepository(parsedUrl, (stage, progress) => {
        emitJobUpdate({
          jobId,
          repoUrl: parsedUrl.canonicalUrl,
          repoId: parsedUrl.repoId,
          stage,
          progress,
          status: 'running',
        });
      });

      emitJobUpdate({
        jobId,
        repoUrl: parsedUrl.canonicalUrl,
        repoId: analysis.id,
        stage: 'Analysis complete',
        progress: 100,
        status: 'completed',
      });
    } catch (err) {
      const code = err instanceof RepoAnalysisError ? err.code : 'GIT_ERROR';
      const message = err instanceof Error ? err.message : 'Repository analysis failed.';
      emitJobUpdate({
        jobId,
        repoUrl: parsedUrl.canonicalUrl,
        repoId: parsedUrl.repoId,
        stage: 'Analysis failed',
        progress: 0,
        status: 'failed',
        error: message,
        errorCode: code,
      });
    }
  })();

  res.status(202).json({ job: initialJob });
});

repoRouter.get('/jobs/:jobId', (req: Request, res: Response) => {
  const job = jobs.get(String(req.params.jobId));
  if (!job) {
    res.status(404).json({ error: 'Analysis job not found.' });
    return;
  }
  res.json(job);
});

repoRouter.get('/jobs/:jobId/stream', (req: Request, res: Response) => {
  const jobId = String(req.params.jobId);
  const current = jobs.get(jobId);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const send = (payload: AnalysisJobStatus) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
    if (payload.status === 'completed' || payload.status === 'failed') {
      res.end();
    }
  };

  if (!current) {
    res.write(`data: ${JSON.stringify({ jobId, status: 'failed', error: 'Job not found' })}\n\n`);
    res.end();
    return;
  }

  send(current);
  if (current.status === 'completed' || current.status === 'failed') return;

  const listener = (update: AnalysisJobStatus) => send(update);
  jobEvents.on(jobId, listener);

  req.on('close', () => {
    jobEvents.off(jobId, listener);
  });
});

repoRouter.get('/:id', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  res.json(repo);
});

repoRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    await deleteRepositoryData(String(req.params.id));
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to delete repository' });
  }
});

repoRouter.get('/:id/branches', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  res.json({ defaultBranch: repo.defaultBranch, branches: repo.branches });
});

repoRouter.get('/:id/commits', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }

  const branch = typeof req.query.branch === 'string' ? req.query.branch : 'ALL';
  const author = typeof req.query.author === 'string' ? req.query.author : 'ALL';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const mergesOnly = req.query.mergesOnly === 'true';
  const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom : '';
  const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo : '';
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(500, Math.max(1, Number(req.query.limit || 200)));

  const fromTs = dateFrom ? Math.floor(new Date(dateFrom).getTime() / 1000) : null;
  const toTs = dateTo ? Math.floor(new Date(dateTo + 'T23:59:59Z').getTime() / 1000) : null;

  const filtered = repo.commits.filter(c => {
    if (branch !== 'ALL' && !c.branches.includes(branch) && c.primaryBranch !== branch) return false;
    if (author !== 'ALL' && c.authorName !== author) return false;
    if (mergesOnly && !c.isMerge) return false;
    if (fromTs && !Number.isNaN(fromTs) && c.timestamp < fromTs) return false;
    if (toTs && !Number.isNaN(toTs) && c.timestamp > toTs) return false;
    if (search) {
      const hay = `${c.hash} ${c.message} ${c.authorName} ${c.files.map(f => f.path).join(' ')}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const start = (page - 1) * limit;
  res.json({
    total: filtered.length,
    page,
    limit,
    commits: filtered.slice(start, start + limit),
  });
});

repoRouter.get('/:id/commits/:hash', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const hash = String(req.params.hash);
  const commit = repo.commits.find(c => c.hash === hash || c.shortHash === hash);
  if (!commit) {
    res.status(404).json({ error: 'Commit not found.' });
    return;
  }
  res.json(commit);
});

repoRouter.get('/:id/commits/:hash/diff', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  try {
    const detail = await getCommitDiffDetails(repo, String(req.params.hash));
    res.json(detail);
  } catch (err) {
    const status = err instanceof RepoAnalysisError ? err.httpStatus : 500;
    res.status(status).json({ error: err instanceof Error ? err.message : 'Failed to load diff' });
  }
});

repoRouter.post('/:id/explain', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const bodySchema = z.object({ hash: z.string().min(4) });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Expected { hash: string }.' });
    return;
  }
  try {
    const detail = await getCommitDiffDetails(repo, parsed.data.hash);
    const explanation = await explainCommit(repo, detail);
    res.json(explanation);
  } catch (err) {
    const status = err instanceof RepoAnalysisError ? err.httpStatus : 500;
    res.status(status).json({ error: err instanceof Error ? err.message : 'Failed to explain commit' });
  }
});

repoRouter.post('/:id/summarize-range', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const bodySchema = z.object({ fromHash: z.string().min(4), toHash: z.string().min(4) });
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Expected { fromHash, toHash }.' });
    return;
  }
  try {
    const summary = await summarizeCommitRange(repo, parsed.data.fromHash, parsed.data.toHash);
    res.json(summary);
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Failed to summarize range' });
  }
});

repoRouter.get('/:id/dependencies', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  res.json(repo.dependencies);
});

repoRouter.get('/:id/modules/:moduleId', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const moduleId = decodeURIComponent(String(req.params.moduleId));
  const mod = repo.dependencies.modules.find(m => m.id === moduleId);
  if (!mod) {
    res.status(404).json({ error: `Module "${moduleId}" not found.` });
    return;
  }
  const ai = await explainModuleWithAI(repo, mod);
  res.json({
    ...mod,
    aiExplanation: ai.explanation,
    explanationMode: ai.mode,
  });
});

repoRouter.get('/:id/files/content', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const relPath = typeof req.query.path === 'string' ? req.query.path : '';
  if (!relPath) {
    res.status(400).json({ error: 'Missing ?path= parameter.' });
    return;
  }
  try {
    const full = await resolveRepoFilePath(repo.id, relPath);
    const stat = await fs.stat(full);
    if (stat.size > 200_000) {
      const content = await fs.readFile(full, 'utf8');
      res.json({ path: relPath, content: content.slice(0, 60_000), truncated: true, size: stat.size });
      return;
    }
    const content = await fs.readFile(full, 'utf8');
    res.json({ path: relPath, content, truncated: false, size: stat.size });
  } catch {
    res.status(404).json({ error: `File "${relPath}" not readable.` });
  }
});

const chatSchema = z.object({
  question: z.string().min(1).max(1500),
  scope: z
    .object({
      type: z.enum(['global', 'commit', 'module', 'range']).default('global'),
      commitHash: z.string().optional(),
      moduleId: z.string().optional(),
      rangeToHash: z.string().optional(),
    })
    .default({ type: 'global' }),
});

repoRouter.post('/:id/chat', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat request payload.' });
    return;
  }
  try {
    const answer = await answerRepositoryQuestion(repo, parsed.data.question, parsed.data.scope);
    res.json(answer);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Chat processing failed' });
  }
});

repoRouter.get('/:id/onboarding', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const pathPlan = buildOnboardingPath(repo);
  res.json(pathPlan);
});

repoRouter.get('/:id/impact', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const target = typeof req.query.target === 'string' ? req.query.target : repo.dependencies.modules[0]?.id || '';
  const targetType = req.query.type === 'file' ? 'file' : 'module';
  if (!target) {
    res.status(400).json({ error: 'No target file or module available for impact analysis.' });
    return;
  }
  const rawImpact = analyzeChangeImpact(repo, target, targetType);
  const enriched = await enrichImpactWithAI(repo, rawImpact);
  res.json(enriched);
});

repoRouter.get('/:id/analytics', async (req: Request, res: Response) => {
  const repo = await loadRepositoryAnalysis(String(req.params.id));
  if (!repo) {
    res.status(404).json({ error: 'Analyzed repository not found.' });
    return;
  }
  const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined;
  const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined;
  const moduleId = typeof req.query.moduleId === 'string' ? req.query.moduleId : undefined;
  const report = computeAnalytics(repo, { dateFrom, dateTo, moduleId });
  res.json(report);
});

void config;
