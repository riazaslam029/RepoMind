export type AIMode = 'gemini' | 'llm' | 'deterministic';

export interface AnalysisLimits {
  maxCommitsPerBranch: number;
  maxBranches: number;
  maxRepoSizeMb: number;
}

export interface TruncationInfo {
  isTruncated: boolean;
  branchesTotal: number;
  branchesAnalyzed: number;
  commitsOmitted: boolean;
  reasons: string[];
}

export interface LanguageStat {
  language: string;
  files: number;
  bytes: number;
  percentage: number;
}

export interface BranchInfo {
  name: string;
  tipHash: string;
  isDefault: boolean;
  isMerged: boolean;
  commitCount: number;
  lastCommitDate: string;
}

export interface FileChangeStat {
  path: string;
  additions: number;
  deletions: number;
  status: 'A' | 'M' | 'D' | 'R' | 'C' | 'T' | 'U';
  moduleId: string;
}

export interface FileDiffItem extends FileChangeStat {
  diff: string;
  truncated?: boolean;
}

export interface CommitRecord {
  hash: string;
  shortHash: string;
  parents: string[];
  isMerge: boolean;
  mergedFromBranch?: string;
  authorName: string;
  authorEmail: string;
  date: string;
  timestamp: number;
  message: string;
  subject: string;
  body: string;
  branches: string[];
  primaryBranch: string;
  lane: number;
  files: FileChangeStat[];
  totalAdditions: number;
  totalDeletions: number;
}

export interface CommitDetailResponse {
  commit: CommitRecord;
  files: FileDiffItem[];
  diffTruncated: boolean;
  omittedFiles: string[];
}

export interface CommitExplanation {
  hash: string;
  mode: AIMode;
  model?: string;
  whatChanged: string;
  whyChanged: string;
  whyExplicitlyStated: boolean;
  technicalImpact: string;
  filesAffected: Array<{ path: string; role: string; additions: number; deletions: number }>;
  changeStats: { filesChanged: number; additions: number; deletions: number };
  potentialImpact: {
    affectedModules: string[];
    summary: string;
  };
  analysisCoverage: {
    complete: boolean;
    analyzedFiles: string[];
    omittedFiles: string[];
    note?: string;
  };
}

export interface RangeSummary {
  fromHash: string;
  toHash: string;
  mode: AIMode;
  model?: string;
  commitCount: number;
  commits: Array<{ hash: string; shortHash: string; subject: string; authorName: string; date: string; isMerge: boolean }>;
  featureEvolution: string;
  bugFixSummary: string;
  moduleChanges: Array<{ moduleId: string; filesChanged: number; additions: number; deletions: number }>;
  filesChanged: FileChangeStat[];
  totalAdditions: number;
  totalDeletions: number;
  analysisCoverage: {
    complete: boolean;
    analyzedCommits: number;
    omittedNote?: string;
  };
}

export type DependencyRelationKind = 'direct' | 'inferred' | 'unresolved';

export interface ImportReference {
  sourceFile: string;
  rawSpecifier: string;
  resolvedTargetFile?: string;
  targetModuleId?: string;
  line: number;
  kind: DependencyRelationKind;
}

export interface ModuleNode {
  id: string;
  name: string;
  path: string;
  files: string[];
  fileCount: number;
  languages: string[];
  primaryLanguage: string;
  dependsOn: string[];
  dependedBy: string[];
  inferredDependsOn: string[];
  unresolvedImports: string[];
  importantImports: ImportReference[];
  responsibility: string;
  aiExplanation?: string;
  explanationMode?: AIMode;
  x: number;
  y: number;
}

export interface DependencyEdge {
  id: string;
  source: string;
  target: string;
  kind: DependencyRelationKind;
  weight: number;
  sampleImports: ImportReference[];
}

export interface DependencyGraph {
  defaultBranch: string;
  supportedLanguages: string[];
  usedFolderFallback: boolean;
  modules: ModuleNode[];
  edges: DependencyEdge[];
  unresolvedCount: number;
}

export interface Citation {
  type: 'commit' | 'file' | 'module';
  id: string;
  label: string;
  detail?: string;
  line?: number;
}

export interface ChatResponsePayload {
  answer: string;
  mode: AIMode;
  model?: string;
  evidenceSummary: string;
  insufficientEvidence: boolean;
  citations: Citation[];
}

export interface OnboardingStep {
  id: string;
  order: number;
  title: string;
  category: 'structure' | 'entry' | 'config' | 'core' | 'api' | 'feature' | 'docs' | 'tests';
  moduleId?: string;
  files: string[];
  reason: string;
  explanation: string;
  suggestedQuestion: string;
}

export interface OnboardingPath {
  repoId: string;
  mode: AIMode;
  summary: string;
  steps: OnboardingStep[];
}

export interface ImpactNode {
  id: string;
  label: string;
  kind: 'target' | 'direct-dependent' | 'transitive-dependent' | 'dependency' | 'cochange';
  confidence: 'confirmed-static' | 'potential-transitive' | 'historical-cochange';
  moduleId: string;
}

export interface ImpactAnalysis {
  target: string;
  targetType: 'file' | 'module';
  moduleId: string;
  mode: AIMode;
  directDependents: Array<{ id: string; moduleId: string; imports: ImportReference[] }>;
  transitiveDependents: Array<{ id: string; moduleId: string; path: string[] }>;
  directDependencies: string[];
  connectedModules: string[];
  cochangeFiles: Array<{ file: string; cochangeCount: number; percentage: number }>;
  relevantCommits: Array<{ hash: string; shortHash: string; subject: string; authorName: string; date: string }>;
  nodes: ImpactNode[];
  edges: Array<{ source: string; target: string; confidence: ImpactNode['confidence'] }>;
  explanation: string;
  disclaimer: string;
}

export interface AnalyticsReport {
  totalCommits: number;
  totalAdditions: number;
  totalDeletions: number;
  contributors: Array<{
    name: string;
    email: string;
    commits: number;
    sharePercent: number;
    additions: number;
    deletions: number;
    modulesTouched: string[];
    firstCommitDate: string;
    lastCommitDate: string;
    note: string;
  }>;
  frequentFiles: Array<{ path: string; moduleId: string; changes: number; additions: number; deletions: number }>;
  activeModules: Array<{ moduleId: string; commits: number; filesChanged: number; additions: number; deletions: number; contributors: string[] }>;
  activityOverTime: Array<{ period: string; commits: number; merges: number; additions: number; deletions: number }>;
  branchActivity: Array<{ name: string; commits: number; isDefault: boolean; isMerged: boolean; lastCommitDate: string }>;
  cochanges: Array<{ fileA: string; fileB: string; count: number; percentage: number }>;
}

export interface FileTreeNode {
  name: string;
  path: string;
  type: 'dir' | 'file';
  size?: number;
  language?: string;
  children?: FileTreeNode[];
}

export interface RepositoryAnalysis {
  id: string;
  name: string;
  owner: string;
  repoName: string;
  url: string;
  description: string;
  defaultBranch: string;
  primaryLanguage: string;
  languages: LanguageStat[];
  sizeMb: number;
  analyzedAt: string;
  status: 'ready' | 'partial';
  limits: AnalysisLimits;
  truncation: TruncationInfo;
  stats: {
    totalCommits: number;
    totalBranches: number;
    totalContributors: number;
    totalFiles: number;
    totalModules: number;
    mergeCommits: number;
  };
  branches: BranchInfo[];
  commits: CommitRecord[];
  dependencies: DependencyGraph;
  fileTree: FileTreeNode[];
}

export interface RepositorySummaryItem {
  id: string;
  name: string;
  url: string;
  defaultBranch: string;
  primaryLanguage: string;
  analyzedAt: string;
  totalCommits: number;
  totalBranches: number;
  totalModules: number;
  sizeMb: number;
}

export interface AnalysisJobStatus {
  jobId: string;
  repoUrl: string;
  repoId?: string;
  stage: string;
  progress: number;
  status: 'queued' | 'running' | 'completed' | 'failed';
  error?: string;
  errorCode?: 'INVALID_URL' | 'INACCESSIBLE' | 'EMPTY_REPO' | 'OVERSIZED' | 'TIMEOUT' | 'GIT_ERROR';
}

export interface HealthResponse {
  status: 'ok';
  gitVersion: string;
  aiMode: AIMode;
  aiProvider: string;
  llmModel: string;
  geminiModel: string;
  limits: AnalysisLimits;
  cachedRepos: number;
}
