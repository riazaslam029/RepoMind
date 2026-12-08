import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { config, getResolvedLlmConfig, isLlmConfigured } from './config.js';
import { safeExecFile } from './utils/safeExec.js';
import { ensureDataDirs, listCachedRepositories } from './services/repoCache.js';
import { repoRouter } from './routes/repositories.js';
import type { HealthResponse } from '../../shared/types.js';

const app = express();

app.use(
  cors({
    origin: [config.corsOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '1mb' }));

// Simple in-memory request rate guard for /analyze and /chat
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
app.use('/api/repositories', (req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST') {
    const key = req.ip || 'local';
    const now = Date.now();
    const bucket = rateBuckets.get(key) || { count: 0, resetAt: now + 60_000 };
    if (now > bucket.resetAt) {
      bucket.count = 0;
      bucket.resetAt = now + 60_000;
    }
    bucket.count++;
    rateBuckets.set(key, bucket);
    if (bucket.count > 60) {
      res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment and retry.' });
      return;
    }
  }
  next();
});

app.get('/health', async (_req: Request, res: Response) => {
  let gitVersion = 'unknown';
  try {
    const resGit = await safeExecFile('git', ['--version'], { timeoutMs: 5000 });
    gitVersion = resGit.stdout.trim();
  } catch {
    gitVersion = 'unavailable';
  }
  const cached = await listCachedRepositories().catch(() => []);
  const llm = getResolvedLlmConfig();
  const payload: HealthResponse = {
    status: 'ok',
    gitVersion,
    aiMode: llm.provider === 'gemini' ? 'gemini' : llm.provider === 'deterministic' ? 'deterministic' : 'llm',
    aiProvider: llm.provider,
    llmModel: llm.model,
    geminiModel: llm.model,
    limits: config.limits,
    cachedRepos: cached.length,
  };
  res.json(payload);
});

app.use('/api/repositories', repoRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : 'Internal server error';
  res.status(500).json({ error: message });
});

await ensureDataDirs();

app.listen(config.port, () => {
  const llm = getResolvedLlmConfig();
  console.log(
    `RepoMind backend listening on http://localhost:${config.port} (AI mode: ${isLlmConfigured() ? `${llm.provider} / ${llm.model}` : 'Deterministic fallback'})`
  );
});
