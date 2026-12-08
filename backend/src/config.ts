import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import type { AnalysisLimits } from '../../shared/types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnv = path.resolve(__dirname, '../../.env');
const localEnv = path.resolve(__dirname, '../.env');
dotenv.config({ path: rootEnv });
dotenv.config({ path: localEnv });

export type LlmProviderKind = 'gemini' | 'openai-compatible' | 'anthropic' | 'deterministic';

export interface ResolvedLlmConfig {
  provider: LlmProviderKind;
  apiKey: string;
  baseUrl: string;
  model: string;
}

const rawProvider = (process.env.LLM_PROVIDER || 'auto').trim().toLowerCase();
const rawGenericKey = (process.env.LLM_API_KEY || '').trim();
const rawGeminiKey = (process.env.GEMINI_API_KEY || '').trim();
const rawOpenAiKey = (process.env.OPENAI_API_KEY || '').trim();
const rawAnthropicKey = (process.env.ANTHROPIC_API_KEY || '').trim();
const rawBaseUrl = (process.env.LLM_BASE_URL || '').trim().replace(/\/+$/, '');
const rawModel = (process.env.LLM_MODEL || '').trim();

export const config = {
  port: Number(process.env.PORT || 8000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  llmProviderSetting: rawProvider,
  llmApiKey: rawGenericKey,
  llmBaseUrl: rawBaseUrl,
  llmModel: rawModel,
  geminiApiKey: rawGeminiKey,
  geminiModel: (process.env.GEMINI_MODEL || rawModel || 'gemini-2.5-flash').trim(),
  openAiApiKey: rawOpenAiKey,
  anthropicApiKey: rawAnthropicKey,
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

export function getResolvedLlmConfig(): ResolvedLlmConfig {
  if (config.llmProviderSetting === 'deterministic') {
    return { provider: 'deterministic', apiKey: '', baseUrl: '', model: 'deterministic' };
  }

  // Explicit OpenAI-compatible or custom base URL
  if (
    config.llmProviderSetting === 'openai-compatible' ||
    config.llmProviderSetting === 'openai' ||
    (config.llmProviderSetting === 'auto' && (config.llmBaseUrl || config.openAiApiKey))
  ) {
    const key = config.llmApiKey || config.openAiApiKey;
    if (key || config.llmBaseUrl) {
      return {
        provider: 'openai-compatible',
        apiKey: key,
        baseUrl: config.llmBaseUrl || 'https://api.openai.com/v1',
        model: config.llmModel || 'gpt-4o-mini',
      };
    }
  }

  // Explicit Anthropic or detected Anthropic key
  if (
    config.llmProviderSetting === 'anthropic' ||
    (config.llmProviderSetting === 'auto' && config.anthropicApiKey)
  ) {
    const key = config.llmApiKey || config.anthropicApiKey;
    if (key) {
      return {
        provider: 'anthropic',
        apiKey: key,
        baseUrl: config.llmBaseUrl || 'https://api.anthropic.com/v1',
        model: config.llmModel || 'claude-3-5-sonnet-latest',
      };
    }
  }

  // Explicit Gemini or detected Gemini/generic key
  if (config.llmProviderSetting === 'gemini' || config.llmProviderSetting === 'auto') {
    const key = config.llmApiKey || config.geminiApiKey;
    if (key) {
      return {
        provider: 'gemini',
        apiKey: key,
        baseUrl: config.llmBaseUrl || 'https://generativelanguage.googleapis.com/v1beta',
        model: config.geminiModel || 'gemini-2.5-flash',
      };
    }
  }

  return { provider: 'deterministic', apiKey: '', baseUrl: '', model: 'deterministic' };
}

export function isLlmConfigured(): boolean {
  return getResolvedLlmConfig().provider !== 'deterministic';
}

export function isGeminiConfigured(): boolean {
  return getResolvedLlmConfig().provider === 'gemini';
}
