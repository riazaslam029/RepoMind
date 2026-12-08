import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import type { AnalysisLimits } from '../../shared/types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnv = path.resolve(__dirname, '../../.env');
const localEnv = path.resolve(__dirname, '../.env');
dotenv.config({ path: rootEnv });
dotenv.config({ path: localEnv });

export const config = {
  port: Number(process.env.PORT || 8000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  limits: {
    maxCommitsPerBranch: Math.max(1, Number(process.env.MAX_COMMITS_PER_BRANCH || 100)),
    maxBranches: Math.max(1, Number(process.env.MAX_BRANCHES || 10)),
    maxRepoSizeMb: Math.max(1, Number(process.env.MAX_REPO_SIZE_MB || 50)),
  } satisfies AnalysisLimits,
  gitCloneTimeoutMs: Number(process.env.GIT_CLONE_TIMEOUT_MS || 120_000),
  gitCmdTimeoutMs: Number(process.env.GIT_CMD_TIMEOUT_MS || 30_000),
  dataDir: path.resolve(__dirname, '../data'),
  reposDir: path.resolve(__dirname, '../data/repos'),
  cacheDir: path.resolve(__dirname, '../data/cache'),
};

export function isGeminiConfigured(): boolean {
  return config.geminiApiKey.length > 0;
}
