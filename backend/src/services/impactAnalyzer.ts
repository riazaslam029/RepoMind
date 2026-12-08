import { deriveModuleId } from './dependencyAnalyzer.js';
import type {
  ImpactAnalysis,
  ImpactNode,
  ImportReference,
  RepositoryAnalysis,
} from '../../../shared/types.js';

/**
 * Analyzes static dependency blast radius and historical co-change / commit context
 * for a selected file or module. Clearly separates confirmed static dependencies from
 * potential transitive or co-change impacts.
 */
export function analyzeChangeImpact(
  repo: RepositoryAnalysis,
  target: string,
  targetType: 'file' | 'module'
): ImpactAnalysis {
  const modules = repo.dependencies.modules;
  const modMap = new Map(modules.map(m => [m.id, m]));
  const resolvedModuleId = targetType === 'module' ? target : deriveModuleId(target);
  const targetMod = modMap.get(resolvedModuleId);

  // Build reverse dependency index for modules
  const reverseModMap = new Map<string, string[]>();
  modules.forEach(m => reverseModMap.set(m.id, []));
  modules.forEach(m => {
    m.dependsOn.forEach(dep => {
      const arr = reverseModMap.get(dep) || [];
      if (!arr.includes(m.id)) arr.push(m.id);
      reverseModMap.set(dep, arr);
    });
  });

  // File-level import matches if targetType === 'file'
  const directFileImports = new Map<string, ImportReference[]>();
  if (targetType === 'file') {
    for (const mod of modules) {
      for (const imp of mod.importantImports) {
        if (imp.kind === 'direct' && imp.resolvedTargetFile === target) {
          const list = directFileImports.get(imp.sourceFile) || [];
          list.push(imp);
          directFileImports.set(imp.sourceFile, list);
        }
      }
    }
  }

  const directDependents: Array<{ id: string; moduleId: string; imports: ImportReference[] }> = [];
  if (targetType === 'file' && directFileImports.size > 0) {
    for (const [srcFile, imps] of directFileImports.entries()) {
      directDependents.push({
        id: srcFile,
        moduleId: deriveModuleId(srcFile),
        imports: imps,
      });
    }
  }

  // Also include module-level direct dependents (confirmed imports from other modules into resolvedModuleId)
  const modDirectDepIds = reverseModMap.get(resolvedModuleId) || [];
  for (const depModId of modDirectDepIds) {
    if (targetType === 'module' || !directDependents.some(d => d.moduleId === depModId)) {
      const depMod = modMap.get(depModId);
      const imps = (depMod?.importantImports || []).filter(
        i =>
          i.kind === 'direct' &&
          i.targetModuleId === resolvedModuleId &&
          (targetType === 'module' || i.resolvedTargetFile === target)
      );
      if (targetType === 'module' || imps.length > 0) {
        directDependents.push({ id: depModId, moduleId: depModId, imports: imps });
      }
    }
  }

  // Transitive dependents via BFS on module dependency graph
  const visited = new Set<string>([resolvedModuleId, ...modDirectDepIds]);
  const transitiveDependents: Array<{ id: string; moduleId: string; path: string[] }> = [];
  const queue: Array<{ id: string; path: string[] }> = modDirectDepIds.map(id => ({
    id,
    path: [resolvedModuleId, id],
  }));

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const nexts = reverseModMap.get(curr.id) || [];
    for (const nxt of nexts) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        const fullPath = [...curr.path, nxt];
        transitiveDependents.push({ id: nxt, moduleId: nxt, path: fullPath });
        queue.push({ id: nxt, path: fullPath });
      }
    }
  }

  // Historical commits touching target
  const relevantCommits = repo.commits
    .filter(c =>
      targetType === 'file'
        ? c.files.some(f => f.path === target)
        : c.files.some(f => f.moduleId === resolvedModuleId)
    )
    .slice(0, 12)
    .map(c => ({
      hash: c.hash,
      shortHash: c.shortHash,
      subject: c.subject,
      authorName: c.authorName,
      date: c.date,
    }));

  // Historical co-change coupling
  const targetCommits = repo.commits.filter(c =>
    targetType === 'file'
      ? c.files.some(f => f.path === target)
      : c.files.some(f => f.moduleId === resolvedModuleId)
  );
  const coCount = new Map<string, number>();
  for (const c of targetCommits) {
    if (c.files.length > 35) continue; // ignore massive initial/refactor commits for co-change noise
    for (const f of c.files) {
      if (targetType === 'file' && f.path === target) continue;
      if (targetType === 'module' && f.moduleId === resolvedModuleId) continue;
      coCount.set(f.path, (coCount.get(f.path) || 0) + 1);
    }
  }
  const denom = Math.max(targetCommits.length, 1);
  const cochangeFiles = [...coCount.entries()]
    .filter(([, count]) => count >= 2 || (denom <= 3 && count >= 1))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([file, cochangeCount]) => ({
      file,
      cochangeCount,
      percentage: Math.min(100, Math.round((cochangeCount / denom) * 100)),
    }));

  // Visual impact graph nodes & edges
  const nodes: ImpactNode[] = [
    {
      id: target,
      label: target,
      kind: 'target',
      confidence: 'confirmed-static',
      moduleId: resolvedModuleId,
    },
  ];
  const edges: Array<{ source: string; target: string; confidence: ImpactNode['confidence'] }> = [];
  const addedNodes = new Set<string>([target]);

  for (const dep of directDependents.slice(0, 10)) {
    if (!addedNodes.has(dep.id)) {
      addedNodes.add(dep.id);
      nodes.push({
        id: dep.id,
        label: dep.id,
        kind: 'direct-dependent',
        confidence: 'confirmed-static',
        moduleId: dep.moduleId,
      });
    }
    edges.push({ source: target, target: dep.id, confidence: 'confirmed-static' });
  }

  for (const td of transitiveDependents.slice(0, 10)) {
    if (!addedNodes.has(td.id)) {
      addedNodes.add(td.id);
      nodes.push({
        id: td.id,
        label: td.id,
        kind: 'transitive-dependent',
        confidence: 'potential-transitive',
        moduleId: td.moduleId,
      });
    }
    const prev = td.path[td.path.length - 2];
    if (prev && addedNodes.has(prev)) {
      edges.push({ source: prev, target: td.id, confidence: 'potential-transitive' });
    }
  }

  for (const co of cochangeFiles.slice(0, 4)) {
    if (!addedNodes.has(co.file)) {
      addedNodes.add(co.file);
      nodes.push({
        id: co.file,
        label: co.file,
        kind: 'cochange',
        confidence: 'historical-cochange',
        moduleId: deriveModuleId(co.file),
      });
      edges.push({ source: target, target: co.file, confidence: 'historical-cochange' });
    }
  }

  const directDependencies = targetMod?.dependsOn || [];
  const connectedModules = [...new Set([...directDependents.map(d => d.moduleId), ...transitiveDependents.map(t => t.moduleId), ...directDependencies])];

  const explanation =
    directDependents.length > 0
      ? `Static import analysis identified ${directDependents.length} direct dependent(s) referencing ${target} and ${transitiveDependents.length} transitive module(s) downstream. ${relevantCommits.length} historical commit(s) modified this target.`
      : `No direct static dependents were detected importing ${target} within the analyzed default branch. ${cochangeFiles.length > 0 ? `${cochangeFiles.length} file(s) historically changed in the same commits.` : 'Verify runtime entry points or dynamic imports separately.'}`;

  return {
    target,
    targetType,
    moduleId: resolvedModuleId,
    mode: 'deterministic',
    directDependents,
    transitiveDependents,
    directDependencies,
    connectedModules,
    cochangeFiles,
    relevantCommits,
    nodes,
    edges,
    explanation,
    disclaimer:
      'Static dependency edges represent confirmed import statements; transitive paths and historical co-changes indicate potential impact areas and do not guarantee runtime breakage.',
  };
}
