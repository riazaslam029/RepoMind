import type {
  AnalysisJobStatus,
  AnalyticsReport,
  ChatResponsePayload,
  CommitDetailResponse,
  CommitExplanation,
  CommitRecord,
  DependencyGraph,
  HealthResponse,
  ImpactAnalysis,
  ModuleNode,
  OnboardingPath,
  RangeSummary,
  RepositoryAnalysis,
  RepositorySummaryItem,
} from '../../../shared/types.ts';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const errObj = data as { error?: string; detail?: string; code?: string } | null;
    const msg = errObj?.error || errObj?.detail || `HTTP ${res.status} error`;
    const err = new Error(msg) as Error & { code?: string; status?: number };
    err.code = errObj?.code;
    err.status = res.status;
    throw err;
  }

  return data as T;
}

export const api = {
  health(): Promise<HealthResponse> {
    return requestJson('/health');
  },

  listRepositories(): Promise<{ repositories: RepositorySummaryItem[] }> {
    return requestJson('/api/repositories');
  },

  analyzeRepository(
    repoUrl: string,
    forceRefresh = false
  ): Promise<{ job: AnalysisJobStatus; repository?: RepositoryAnalysis }> {
    return requestJson('/api/repositories/analyze', {
      method: 'POST',
      body: JSON.stringify({ repoUrl, forceRefresh }),
    });
  },

  streamJob(
    jobId: string,
    onUpdate: (job: AnalysisJobStatus) => void,
    onDone: (job: AnalysisJobStatus) => void,
    onError: (msg: string) => void
  ): () => void {
    const es = new EventSource(`${API_BASE}/api/repositories/jobs/${encodeURIComponent(jobId)}/stream`);
    let closed = false;

    es.onmessage = ev => {
      try {
        const job = JSON.parse(ev.data) as AnalysisJobStatus;
        onUpdate(job);
        if (job.status === 'completed' || job.status === 'failed') {
          closed = true;
          es.close();
          onDone(job);
        }
      } catch {
        // ignore parse glitch
      }
    };

    es.onerror = () => {
      if (closed) return;
      es.close();
      // Fallback poll once in case SSE connection dropped right at completion
      requestJson<AnalysisJobStatus>(`/api/repositories/jobs/${encodeURIComponent(jobId)}`)
        .then(job => {
          onUpdate(job);
          if (job.status === 'completed' || job.status === 'failed') {
            onDone(job);
          } else {
            onError('Live progress stream disconnected. Please retry.');
          }
        })
        .catch(() => onError('Lost connection to analysis stream.'));
    };

    return () => {
      closed = true;
      es.close();
    };
  },

  getRepository(id: string): Promise<RepositoryAnalysis> {
    return requestJson(`/api/repositories/${encodeURIComponent(id)}`);
  },

  deleteRepository(id: string): Promise<{ deleted: boolean }> {
    return requestJson(`/api/repositories/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  getCommits(
    id: string,
    params: {
      branch?: string;
      author?: string;
      search?: string;
      mergesOnly?: boolean;
      dateFrom?: string;
      dateTo?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{ total: number; page: number; limit: number; commits: CommitRecord[] }> {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'ALL' && v !== false) qs.set(k, String(v));
    });
    return requestJson(`/api/repositories/${encodeURIComponent(id)}/commits?${qs.toString()}`);
  },

  getCommitDiff(id: string, hash: string): Promise<CommitDetailResponse> {
    return requestJson(
      `/api/repositories/${encodeURIComponent(id)}/commits/${encodeURIComponent(hash)}/diff`
    );
  },

  explainCommit(id: string, hash: string): Promise<CommitExplanation> {
    return requestJson(`/api/repositories/${encodeURIComponent(id)}/explain`, {
      method: 'POST',
      body: JSON.stringify({ hash }),
    });
  },

  summarizeRange(id: string, fromHash: string, toHash: string): Promise<RangeSummary> {
    return requestJson(`/api/repositories/${encodeURIComponent(id)}/summarize-range`, {
      method: 'POST',
      body: JSON.stringify({ fromHash, toHash }),
    });
  },

  getDependencies(id: string): Promise<DependencyGraph> {
    return requestJson(`/api/repositories/${encodeURIComponent(id)}/dependencies`);
  },

  getModuleDetail(id: string, moduleId: string): Promise<ModuleNode> {
    return requestJson(
      `/api/repositories/${encodeURIComponent(id)}/modules/${encodeURIComponent(moduleId)}`
    );
  },

  getFileContent(
    id: string,
    filePath: string
  ): Promise<{ path: string; content: string; truncated: boolean; size: number }> {
    return requestJson(
      `/api/repositories/${encodeURIComponent(id)}/files/content?path=${encodeURIComponent(filePath)}`
    );
  },

  askChat(
    id: string,
    question: string,
    scope: { type: 'global' | 'commit' | 'module' | 'range'; commitHash?: string; moduleId?: string }
  ): Promise<ChatResponsePayload> {
    return requestJson(`/api/repositories/${encodeURIComponent(id)}/chat`, {
      method: 'POST',
      body: JSON.stringify({ question, scope }),
    });
  },

  getOnboarding(id: string): Promise<OnboardingPath> {
    return requestJson(`/api/repositories/${encodeURIComponent(id)}/onboarding`);
  },

  getImpact(id: string, target: string, type: 'file' | 'module'): Promise<ImpactAnalysis> {
    return requestJson(
      `/api/repositories/${encodeURIComponent(id)}/impact?target=${encodeURIComponent(target)}&type=${type}`
    );
  },

  getAnalytics(
    id: string,
    params: { dateFrom?: string; dateTo?: string; moduleId?: string } = {}
  ): Promise<AnalyticsReport> {
    const qs = new URLSearchParams();
    if (params.dateFrom) qs.set('dateFrom', params.dateFrom);
    if (params.dateTo) qs.set('dateTo', params.dateTo);
    if (params.moduleId && params.moduleId !== 'ALL') qs.set('moduleId', params.moduleId);
    return requestJson(`/api/repositories/${encodeURIComponent(id)}/analytics?${qs.toString()}`);
  },
};
