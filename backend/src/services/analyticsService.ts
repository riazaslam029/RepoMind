import type { AnalyticsReport, RepositoryAnalysis } from '../../../shared/types.js';

export interface AnalyticsFilters {
  dateFrom?: string;
  dateTo?: string;
  moduleId?: string;
}

/**
 * Computes contributor activity, file churn, module evolution, branch activity,
 * and co-change coupling directly from analyzed Git commits.
 */
export function computeAnalytics(repo: RepositoryAnalysis, filters: AnalyticsFilters = {}): AnalyticsReport {
  const fromTs = filters.dateFrom ? Math.floor(new Date(filters.dateFrom).getTime() / 1000) : null;
  const toTs = filters.dateTo
    ? Math.floor(new Date(filters.dateTo + 'T23:59:59Z').getTime() / 1000)
    : null;

  const commits = repo.commits.filter(c => {
    if (fromTs && !Number.isNaN(fromTs) && c.timestamp < fromTs) return false;
    if (toTs && !Number.isNaN(toTs) && c.timestamp > toTs) return false;
    if (filters.moduleId && filters.moduleId !== 'ALL') {
      if (!c.files.some(f => f.moduleId === filters.moduleId)) return false;
    }
    return true;
  });

  const totalCommits = commits.length;
  let totalAdditions = 0;
  let totalDeletions = 0;

  const contribMap = new Map<
    string,
    {
      name: string;
      email: string;
      commits: number;
      additions: number;
      deletions: number;
      modules: Set<string>;
      firstTs: number;
      lastTs: number;
      firstDate: string;
      lastDate: string;
    }
  >();

  const fileMap = new Map<string, { path: string; moduleId: string; changes: number; additions: number; deletions: number }>();
  const modMap = new Map<string, { commits: number; files: Set<string>; additions: number; deletions: number; contributors: Set<string> }>();
  const periodMap = new Map<string, { commits: number; merges: number; additions: number; deletions: number }>();
  const pairCounts = new Map<string, number>();
  const fileCommitCounts = new Map<string, number>();

  for (const c of commits) {
    totalAdditions += c.totalAdditions;
    totalDeletions += c.totalDeletions;

    const contribKey = c.authorName;
    const existingContrib = contribMap.get(contribKey) || {
      name: c.authorName,
      email: c.authorEmail,
      commits: 0,
      additions: 0,
      deletions: 0,
      modules: new Set<string>(),
      firstTs: c.timestamp,
      lastTs: c.timestamp,
      firstDate: c.date,
      lastDate: c.date,
    };
    existingContrib.commits++;
    existingContrib.additions += c.totalAdditions;
    existingContrib.deletions += c.totalDeletions;
    if (c.timestamp < existingContrib.firstTs) {
      existingContrib.firstTs = c.timestamp;
      existingContrib.firstDate = c.date;
    }
    if (c.timestamp > existingContrib.lastTs) {
      existingContrib.lastTs = c.timestamp;
      existingContrib.lastDate = c.date;
    }

    const period = c.date.slice(0, 10); // YYYY-MM-DD
    const pAgg = periodMap.get(period) || { commits: 0, merges: 0, additions: 0, deletions: 0 };
    pAgg.commits++;
    if (c.isMerge) pAgg.merges++;
    pAgg.additions += c.totalAdditions;
    pAgg.deletions += c.totalDeletions;
    periodMap.set(period, pAgg);

    const touchedModsInCommit = new Set<string>();
    const commitFilesFiltered = filters.moduleId && filters.moduleId !== 'ALL'
      ? c.files.filter(f => f.moduleId === filters.moduleId)
      : c.files;

    for (const f of commitFilesFiltered) {
      existingContrib.modules.add(f.moduleId);
      touchedModsInCommit.add(f.moduleId);

      const fAgg = fileMap.get(f.path) || {
        path: f.path,
        moduleId: f.moduleId,
        changes: 0,
        additions: 0,
        deletions: 0,
      };
      fAgg.changes++;
      fAgg.additions += f.additions;
      fAgg.deletions += f.deletions;
      fileMap.set(f.path, fAgg);

      fileCommitCounts.set(f.path, (fileCommitCounts.get(f.path) || 0) + 1);
    }

    for (const mId of touchedModsInCommit) {
      const mAgg = modMap.get(mId) || {
        commits: 0,
        files: new Set<string>(),
        additions: 0,
        deletions: 0,
        contributors: new Set<string>(),
      };
      mAgg.commits++;
      mAgg.contributors.add(c.authorName);
      commitFilesFiltered
        .filter(f => f.moduleId === mId)
        .forEach(f => {
          mAgg.files.add(f.path);
          mAgg.additions += f.additions;
          mAgg.deletions += f.deletions;
        });
      modMap.set(mId, mAgg);
    }

    contribMap.set(contribKey, existingContrib);

    // Co-change coupling for reasonably sized commits
    const uniquePaths = [...new Set(commitFilesFiltered.map(f => f.path))].sort();
    if (uniquePaths.length >= 2 && uniquePaths.length <= 20) {
      for (let i = 0; i < uniquePaths.length; i++) {
        for (let j = i + 1; j < uniquePaths.length; j++) {
          const key = `${uniquePaths[i]}|||${uniquePaths[j]}`;
          pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
        }
      }
    }
  }

  const contributors = [...contribMap.values()]
    .sort((a, b) => b.commits - a.commits)
    .map(c => ({
      name: c.name,
      email: c.email,
      commits: c.commits,
      sharePercent: totalCommits ? Math.round((c.commits / totalCommits) * 1000) / 10 : 0,
      additions: c.additions,
      deletions: c.deletions,
      modulesTouched: [...c.modules].slice(0, 8),
      firstCommitDate: c.firstDate,
      lastCommitDate: c.lastDate,
      note: `Recorded ${c.commits} commit(s) across ${c.modules.size} module(s); commit count reflects recorded history, not sole expertise.`,
    }));

  const frequentFiles = [...fileMap.values()]
    .sort((a, b) => b.changes - a.changes || b.additions - a.additions)
    .slice(0, 12);

  const activeModules = [...modMap.entries()]
    .map(([moduleId, v]) => ({
      moduleId,
      commits: v.commits,
      filesChanged: v.files.size,
      additions: v.additions,
      deletions: v.deletions,
      contributors: [...v.contributors],
    }))
    .sort((a, b) => b.commits - a.commits)
    .slice(0, 12);

  const activityOverTime = [...periodMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([period, v]) => ({ period, ...v }));

  const branchActivity = repo.branches.map(b => ({
    name: b.name,
    commits: b.commitCount,
    isDefault: b.isDefault,
    isMerged: b.isMerged,
    lastCommitDate: b.lastCommitDate,
  }));

  const cochanges = [...pairCounts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([key, count]) => {
      const [fileA, fileB] = key.split('|||');
      const maxSingle = Math.max(fileCommitCounts.get(fileA) || 1, fileCommitCounts.get(fileB) || 1);
      return {
        fileA,
        fileB,
        count,
        percentage: Math.min(100, Math.round((count / maxSingle) * 100)),
      };
    });

  return {
    totalCommits,
    totalAdditions,
    totalDeletions,
    contributors,
    frequentFiles,
    activeModules,
    activityOverTime,
    branchActivity,
    cochanges,
  };
}
