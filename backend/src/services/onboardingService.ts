import path from 'node:path';
import type { OnboardingPath, OnboardingStep, RepositoryAnalysis } from '../../../shared/types.js';

/**
 * Generates an evidence-backed, repository-specific developer onboarding path
 * from project structure, docs, configs, entry points, module dependency order, and commit hotspots.
 */
export function buildOnboardingPath(repo: RepositoryAnalysis): OnboardingPath {
  const allFiles = repo.dependencies.modules.flatMap(m => m.files);
  const steps: OnboardingStep[] = [];
  let order = 1;

  // 1. Documentation & Structure
  const docFiles = allFiles.filter(f =>
    /^(readme|contributing|architecture|docs\/)/i.test(f)
  );
  const rootConfigs = allFiles.filter(f =>
    /^([^/]*\.(json|toml|yaml|yml)|dockerfile|makefile|tsconfig\.json|\.env\.example)$/i.test(f)
  );

  steps.push({
    id: 'step-structure',
    order: order++,
    title: 'Understand Project Structure & Docs',
    category: 'structure',
    files: [...docFiles.slice(0, 4), ...rootConfigs.slice(0, 4)].slice(0, 6),
    reason: `${repo.stats.totalFiles} tracked files organized into ${repo.stats.totalModules} modules. Primary language: ${repo.primaryLanguage}.`,
    explanation: `Start with ${docFiles[0] || 'top-level repository files'} and build manifests (${rootConfigs.slice(0, 3).join(', ') || 'root configs'}) to understand how dependencies, scripts, and environments are configured.`,
    suggestedQuestion: `Explain the architecture and folder structure of ${repo.name}.`,
  });

  // 2. Entry points
  const entryCandidates = allFiles.filter(f =>
    /(^|\/)(index|main|app|server|cli)\.(ts|tsx|js|jsx|py|java)$/i.test(f)
  );
  if (entryCandidates.length > 0) {
    steps.push({
      id: 'step-entry',
      order: order++,
      title: 'Explore Application Entry Points',
      category: 'entry',
      files: entryCandidates.slice(0, 6),
      reason: `Detected ${entryCandidates.length} entry-point file(s) bootstrapping the application.`,
      explanation: `Read ${entryCandidates.slice(0, 3).join(', ')} to trace initialization, middleware registration, and how modules connect at startup.`,
      suggestedQuestion: `What does ${entryCandidates[0]} initialize when the app starts?`,
    });
  }

  // 3. Topologically ordered core modules (foundations first -> API/service -> UI/pages)
  const modules = repo.dependencies.modules;
  const nonDocTestMods = modules.filter(
    m => m.id !== '(root)' && !/(test|spec|doc|example)/i.test(m.id)
  );

  // Sort by fewest dependencies first (foundational), then higher dependedBy count
  const sortedMods = [...nonDocTestMods].sort((a, b) => {
    if (a.dependsOn.length !== b.dependsOn.length) {
      return a.dependsOn.length - b.dependsOn.length;
    }
    return b.dependedBy.length - a.dependedBy.length;
  });

  for (const mod of sortedMods.slice(0, 4)) {
    const lower = mod.id.toLowerCase();
    const category: OnboardingStep['category'] = lower.includes('route') || lower.includes('api') || lower.includes('controller')
      ? 'api'
      : lower.includes('config')
        ? 'config'
        : mod.dependsOn.length === 0
          ? 'core'
          : 'feature';

    const titlePrefix =
      mod.dependsOn.length === 0
        ? 'Study Foundational Module'
        : mod.dependedBy.length > 0
          ? 'Understand Core Layer'
          : 'Explore Feature Layer';

    steps.push({
      id: `step-mod-${mod.id}`,
      order: order++,
      title: `${titlePrefix}: ${mod.name}`,
      category,
      moduleId: mod.id,
      files: mod.files.slice(0, 5),
      reason:
        mod.dependsOn.length === 0
          ? `Zero internal dependencies; imported by ${mod.dependedBy.length} downstream module(s).`
          : `Depends on ${mod.dependsOn.join(', ')}; ${mod.dependedBy.length} module(s) depend on it.`,
      explanation: mod.responsibility,
      suggestedQuestion: `Explain what ${mod.name} does and what depends on it.`,
    });
  }

  // 4. Frequently modified files (hotspots)
  const fileCounts = new Map<string, number>();
  for (const c of repo.commits) {
    for (const f of c.files) {
      fileCounts.set(f.path, (fileCounts.get(f.path) || 0) + 1);
    }
  }
  const hotspots = [...fileCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([p]) => p);

  if (hotspots.length > 0) {
    steps.push({
      id: 'step-hotspots',
      order: order++,
      title: 'Review High-Churn Feature Files',
      category: 'feature',
      files: hotspots,
      reason: `These files changed most frequently across the analyzed ${repo.stats.totalCommits} commits.`,
      explanation: `Inspect ${hotspots.map(h => path.posix.basename(h)).join(', ')} to see where active development and bug fixes occur.`,
      suggestedQuestion: `Which files changed most frequently and why according to commit history?`,
    });
  }

  // 5. Tests & Deployment
  const testOrDeployFiles = allFiles.filter(f =>
    /(test|spec|__tests__|\.github\/workflows|docker|vercel\.json)/i.test(f)
  );
  if (testOrDeployFiles.length > 0) {
    steps.push({
      id: 'step-tests',
      order: order++,
      title: 'Explore Testing & Deployment Setup',
      category: 'tests',
      files: testOrDeployFiles.slice(0, 6),
      reason: `Found ${testOrDeployFiles.length} test or CI/deployment configuration file(s).`,
      explanation: `Review ${testOrDeployFiles.slice(0, 3).join(', ')} to learn how changes are verified and shipped.`,
      suggestedQuestion: `What tests or CI/deployment files exist in this repository?`,
    });
  }

  return {
    repoId: repo.id,
    mode: 'deterministic',
    summary: `Generated ${steps.length}-step onboarding path ordered from repository setup and foundational modules to active feature layers and tests.`,
    steps,
  };
}
