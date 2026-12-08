import fs from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
import { resolvePathWithinRoot } from './repoCache.js';
import type {
  DependencyEdge,
  DependencyGraph,
  ImportReference,
  ModuleNode,
} from '../../../shared/types.js';

const JS_TS_EXTS = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts']);
const PY_EXTS = new Set(['.py']);
const JAVA_EXTS = new Set(['.java']);

async function readRepositoryFile(
  repoRoot: string,
  relativePath: string,
  maxBytes = Number.POSITIVE_INFINITY
): Promise<string | null> {
  const fullPath = await resolvePathWithinRoot(repoRoot, relativePath);
  const stat = await fs.stat(fullPath);
  if (stat.size > maxBytes) return null;
  return fs.readFile(fullPath, 'utf8');
}

export function detectLanguageFromPath(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.ts':
    case '.tsx':
    case '.mts':
    case '.cts':
      return 'TypeScript';
    case '.js':
    case '.jsx':
    case '.mjs':
    case '.cjs':
      return 'JavaScript';
    case '.py':
      return 'Python';
    case '.java':
      return 'Java';
    case '.go':
      return 'Go';
    case '.rs':
      return 'Rust';
    case '.rb':
      return 'Ruby';
    case '.php':
      return 'PHP';
    case '.cs':
      return 'C#';
    case '.cpp':
    case '.cc':
    case '.cxx':
    case '.hpp':
      return 'C++';
    case '.c':
    case '.h':
      return 'C';
    case '.css':
    case '.scss':
      return 'CSS';
    case '.html':
      return 'HTML';
    case '.json':
      return 'JSON';
    case '.md':
    case '.mdx':
      return 'Markdown';
    case '.yml':
    case '.yaml':
      return 'YAML';
    case '.sql':
      return 'SQL';
    default:
      return 'Other';
  }
}

/**
 * Maps a repository file path to a clean logical module ID.
 * Preserves meaningful second/third-level boundaries (e.g. client/src/pages, server/routes, packages/core)
 * while preventing single-file explosion.
 */
export function deriveModuleId(filePath: string): string {
  const norm = filePath.replace(/\\/g, '/');
  const parts = norm.split('/').filter(Boolean);
  if (parts.length <= 1) return '(root)';

  const dirParts = parts.slice(0, -1);
  // Monorepo conventions: packages/<name>, apps/<name>, services/<name>
  if ((dirParts[0] === 'packages' || dirParts[0] === 'apps' || dirParts[0] === 'services') && dirParts.length >= 2) {
    return `${dirParts[0]}/${dirParts[1]}`;
  }
  // client/src/<area>, frontend/src/<area>, backend/src/<area>
  if (dirParts.length >= 3 && (dirParts[1] === 'src' || dirParts[1] === 'app')) {
    return `${dirParts[0]}/${dirParts[1]}/${dirParts[2]}`;
  }
  // src/<area> or app/<area> or server/<area> or client/<area>
  if (dirParts.length >= 2 && ['src', 'app', 'server', 'client', 'frontend', 'backend', 'api', 'lib', 'core'].includes(dirParts[0])) {
    return `${dirParts[0]}/${dirParts[1]}`;
  }
  return dirParts.length >= 2 ? `${dirParts[0]}/${dirParts[1]}` : dirParts[0];
}

interface RawImport {
  specifier: string;
  line: number;
}

function extractJsTsImports(filePath: string, content: string): RawImport[] {
  const imports: RawImport[] = [];
  const kind = filePath.endsWith('.tsx')
    ? ts.ScriptKind.TSX
    : filePath.endsWith('.jsx')
      ? ts.ScriptKind.JSX
      : filePath.endsWith('.ts') || filePath.endsWith('.mts')
        ? ts.ScriptKind.TS
        : ts.ScriptKind.JS;

  const sf = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, kind);

  function record(node: ts.Node, specifier: string) {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    imports.push({ specifier, line: line + 1 });
  }

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      record(node, node.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      record(node, node.moduleSpecifier.text);
    } else if (
      ts.isCallExpression(node) &&
      node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      const exprText = node.expression.getText(sf);
      if (exprText === 'require' || node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        record(node, node.arguments[0].text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sf);
  return imports;
}

function extractPythonImports(content: string): RawImport[] {
  const imports: RawImport[] = [];
  const lines = content.split(/\r?\n/);
  lines.forEach((lineText, idx) => {
    const trimmed = lineText.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const fromMatch = /^from\s+([.\w]+)\s+import\s+/.exec(trimmed);
    if (fromMatch) {
      imports.push({ specifier: fromMatch[1], line: idx + 1 });
      return;
    }
    const importMatch = /^import\s+([a-zA-Z0-9_.,\s]+)/.exec(trimmed);
    if (importMatch) {
      const mods = importMatch[1].split(',').map(s => s.trim().split(/\s+as\s+/)[0]).filter(Boolean);
      for (const m of mods) {
        imports.push({ specifier: m, line: idx + 1 });
      }
    }
  });
  return imports;
}

function extractJavaImports(content: string): { packageName?: string; imports: RawImport[] } {
  let packageName: string | undefined;
  const imports: RawImport[] = [];
  const lines = content.split(/\r?\n/);
  lines.forEach((lineText, idx) => {
    const trimmed = lineText.trim();
    const pkgMatch = /^package\s+([a-zA-Z0-9_.]+)\s*;/.exec(trimmed);
    if (pkgMatch) packageName = pkgMatch[1];
    const impMatch = /^import\s+(?:static\s+)?([a-zA-Z0-9_.*]+)\s*;/.exec(trimmed);
    if (impMatch) imports.push({ specifier: impMatch[1], line: idx + 1 });
  });
  return { packageName, imports };
}

function resolveJsTsSpecifier(
  sourceFile: string,
  specifier: string,
  allFileSet: Set<string>,
  packageMap: Map<string, string>
): { resolvedFile?: string; kind: 'direct' | 'unresolved' } {
  // Relative imports
  if (specifier.startsWith('.')) {
    const baseDir = path.posix.dirname(sourceFile);
    const joined = path.posix.normalize(path.posix.join(baseDir, specifier));
    const candidates = [
      joined,
      ...['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json'].map(ext => joined + ext),
      ...['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'].map(ext => path.posix.join(joined, 'index' + ext)),
    ];
    for (const c of candidates) {
      if (allFileSet.has(c)) return { resolvedFile: c, kind: 'direct' };
    }
    return { kind: 'unresolved' };
  }

  // Monorepo workspace package name match (e.g. @org/pkg or pkg)
  for (const [pkgName, entryModDir] of packageMap.entries()) {
    if (specifier === pkgName || specifier.startsWith(pkgName + '/')) {
      const candidate = [...allFileSet].find(f => f.startsWith(entryModDir + '/'));
      if (candidate) return { resolvedFile: candidate, kind: 'direct' };
    }
  }

  // Alias like @/components/... -> try matching src/... or client/src/...
  if (specifier.startsWith('@/')) {
    const sub = specifier.slice(2);
    for (const prefix of ['src/', 'client/src/', 'frontend/src/', 'app/']) {
      for (const ext of ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx', '/index.js']) {
        const candidate = prefix + sub + ext;
        if (allFileSet.has(candidate)) return { resolvedFile: candidate, kind: 'direct' };
      }
    }
  }

  return { kind: 'unresolved' };
}

function resolvePythonSpecifier(
  sourceFile: string,
  specifier: string,
  allFileSet: Set<string>
): { resolvedFile?: string; kind: 'direct' | 'unresolved' } {
  if (specifier.startsWith('.')) {
    const dots = specifier.match(/^\.+/)?.[0].length || 1;
    let baseDir = path.posix.dirname(sourceFile);
    for (let i = 1; i < dots; i++) {
      baseDir = path.posix.dirname(baseDir);
    }
    const rest = specifier.slice(dots).replace(/\./g, '/');
    const joined = rest ? path.posix.join(baseDir, rest) : baseDir;
    for (const candidate of [`${joined}.py`, path.posix.join(joined, '__init__.py')]) {
      if (allFileSet.has(candidate)) return { resolvedFile: candidate, kind: 'direct' };
    }
    return { kind: 'unresolved' };
  }

  const slash = specifier.replace(/\./g, '/');
  for (const prefix of ['', 'src/', 'app/', 'backend/']) {
    for (const candidate of [`${prefix}${slash}.py`, `${prefix}${slash}/__init__.py`]) {
      if (allFileSet.has(candidate)) return { resolvedFile: candidate, kind: 'direct' };
    }
  }
  return { kind: 'unresolved' };
}

function resolveJavaSpecifier(
  specifier: string,
  javaClassToFile: Map<string, string>,
  javaPackageToFile: Map<string, string>
): { resolvedFile?: string; kind: 'direct' | 'unresolved' } {
  if (specifier.endsWith('.*')) {
    const pkg = specifier.slice(0, -2);
    const f = javaPackageToFile.get(pkg);
    return f ? { resolvedFile: f, kind: 'direct' } : { kind: 'unresolved' };
  }
  const exact = javaClassToFile.get(specifier);
  if (exact) return { resolvedFile: exact, kind: 'direct' };
  return { kind: 'unresolved' };
}

function layoutModules(modules: ModuleNode[]): void {
  // Topological layered layout (left-to-right from zero-dependency foundations to dependents)
  const inDegree = new Map<string, number>();
  const children = new Map<string, string[]>();
  modules.forEach(m => {
    inDegree.set(m.id, m.dependsOn.length);
    children.set(m.id, []);
  });
  modules.forEach(m => {
    m.dependsOn.forEach(dep => {
      children.get(dep)?.push(m.id);
    });
  });

  const level = new Map<string, number>();
  const queue = modules.filter(m => (inDegree.get(m.id) || 0) === 0).map(m => m.id);
  queue.forEach(id => level.set(id, 0));

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const currLvl = level.get(curr) || 0;
    for (const nxt of children.get(curr) || []) {
      const nextLvl = Math.max(level.get(nxt) || 0, currLvl + 1);
      level.set(nxt, nextLvl);
      const rem = (inDegree.get(nxt) || 1) - 1;
      inDegree.set(nxt, rem);
      if (rem <= 0) queue.push(nxt);
    }
  }

  // Assign remaining (cyclic) nodes
  modules.forEach(m => {
    if (!level.has(m.id)) {
      level.set(m.id, Math.min(4, m.dependsOn.length));
    }
  });

  const byLayer = new Map<number, ModuleNode[]>();
  modules.forEach(m => {
    const l = level.get(m.id) || 0;
    const arr = byLayer.get(l) || [];
    arr.push(m);
    byLayer.set(l, arr);
  });

  const layerKeys = [...byLayer.keys()].sort((a, b) => a - b);
  const colWidth = 240;
  const rowHeight = 105;

  layerKeys.forEach((lk, colIdx) => {
    const list = (byLayer.get(lk) || []).sort((a, b) => b.fileCount - a.fileCount);
    const totalH = (list.length - 1) * rowHeight;
    const startY = Math.max(90, 260 - totalH / 2);
    list.forEach((mod, rowIdx) => {
      mod.x = 130 + colIdx * colWidth;
      mod.y = startY + rowIdx * rowHeight;
    });
  });
}

function summarizeModuleResponsibility(mod: ModuleNode): string {
  const lower = mod.id.toLowerCase();
  const sampleNames = mod.files.slice(0, 4).map(f => path.posix.basename(f)).join(', ');
  let roleHint = 'Repository module';
  if (lower.includes('model') || lower.includes('schema') || lower.includes('entity')) {
    roleHint = 'Data models and schema definitions';
  } else if (lower.includes('route') || lower.includes('controller') || lower.includes('api')) {
    roleHint = 'API routes, request handlers, and endpoint logic';
  } else if (lower.includes('middleware') || lower.includes('auth')) {
    roleHint = 'Authentication, authorization, or request middleware';
  } else if (lower.includes('service') || lower.includes('client')) {
    roleHint = 'Service layer or external/API client wrappers';
  } else if (lower.includes('component') || lower.includes('ui')) {
    roleHint = 'Reusable UI components and view building blocks';
  } else if (lower.includes('page') || lower.includes('view') || lower.includes('screen')) {
    roleHint = 'Application pages and top-level user screens';
  } else if (lower.includes('config') || lower.includes('db')) {
    roleHint = 'Configuration and environment/database setup';
  } else if (lower.includes('util') || lower.includes('helper') || lower.includes('shared') || lower.includes('lib')) {
    roleHint = 'Shared utilities, types, and helper functions';
  } else if (lower.includes('test') || lower.includes('spec')) {
    roleHint = 'Automated tests and verification suites';
  } else if (lower.includes('doc')) {
    roleHint = 'Documentation and guides';
  }

  const depClause =
    mod.dependsOn.length === 0
      ? 'Zero internal module dependencies detected.'
      : `Directly imports ${mod.dependsOn.length} module(s): ${mod.dependsOn.slice(0, 3).join(', ')}${mod.dependsOn.length > 3 ? '...' : ''}.`;

  return `${roleHint} (${mod.fileCount} files, e.g. ${sampleNames}). ${depClause}`;
}

export async function analyzeDependencies(
  repoRoot: string,
  allFiles: string[],
  defaultBranch: string
): Promise<DependencyGraph> {
  const allFileSet = new Set(allFiles);
  const packageMap = new Map<string, string>();

  // Detect workspace package.json names for monorepo resolution
  for (const file of allFiles) {
    if (path.posix.basename(file) === 'package.json') {
      try {
        const raw = await readRepositoryFile(repoRoot, file);
        if (raw !== null) {
          const pkg = JSON.parse(raw) as { name?: string };
          if (pkg.name) {
            packageMap.set(pkg.name, path.posix.dirname(file));
          }
        }
      } catch {
        // ignore invalid package.json
      }
    }
  }

  // Index Java classes
  const javaClassToFile = new Map<string, string>();
  const javaPackageToFile = new Map<string, string>();
  const javaParsed = new Map<string, RawImport[]>();

  for (const file of allFiles) {
    if (JAVA_EXTS.has(path.posix.extname(file).toLowerCase())) {
      try {
        const content = await readRepositoryFile(repoRoot, file);
        if (content !== null) {
          const { packageName, imports } = extractJavaImports(content);
          javaParsed.set(file, imports);
          const className = path.posix.basename(file, '.java');
          if (packageName) {
            javaClassToFile.set(`${packageName}.${className}`, file);
            if (!javaPackageToFile.has(packageName)) javaPackageToFile.set(packageName, file);
          }
        }
      } catch {
        // ignore unreadable
      }
    }
  }

  const modulesMap = new Map<string, ModuleNode>();
  const supportedLangsFound = new Set<string>();

  for (const file of allFiles) {
    const modId = deriveModuleId(file);
    const lang = detectLanguageFromPath(file);
    let mod = modulesMap.get(modId);
    if (!mod) {
      mod = {
        id: modId,
        name: modId,
        path: modId === '(root)' ? '.' : modId,
        files: [],
        fileCount: 0,
        languages: [],
        primaryLanguage: lang,
        dependsOn: [],
        dependedBy: [],
        inferredDependsOn: [],
        unresolvedImports: [],
        importantImports: [],
        responsibility: '',
        x: 150,
        y: 150,
      };
      modulesMap.set(modId, mod);
    }
    mod.files.push(file);
    mod.fileCount++;
    if (!mod.languages.includes(lang) && lang !== 'Other') mod.languages.push(lang);
  }

  const edgeAgg = new Map<
    string,
    { source: string; target: string; kind: 'direct' | 'inferred'; refs: ImportReference[] }
  >();
  let unresolvedCount = 0;

  for (const file of allFiles) {
    const ext = path.posix.extname(file).toLowerCase();
    const srcModId = deriveModuleId(file);
    const srcMod = modulesMap.get(srcModId)!;

    let rawImports: RawImport[] = [];
    let isSupported = false;

    if (JS_TS_EXTS.has(ext)) {
      isSupported = true;
      supportedLangsFound.add(ext.includes('ts') ? 'TypeScript' : 'JavaScript');
      try {
        const content = await readRepositoryFile(repoRoot, file, 512 * 1024);
        if (content !== null) {
          rawImports = extractJsTsImports(file, content);
        }
      } catch {
        // ignore
      }
    } else if (PY_EXTS.has(ext)) {
      isSupported = true;
      supportedLangsFound.add('Python');
      try {
        const content = await readRepositoryFile(repoRoot, file, 512 * 1024);
        if (content !== null) {
          rawImports = extractPythonImports(content);
        }
      } catch {
        // ignore
      }
    } else if (JAVA_EXTS.has(ext)) {
      isSupported = true;
      supportedLangsFound.add('Java');
      rawImports = javaParsed.get(file) || [];
    }

    if (!isSupported) continue;

    for (const imp of rawImports) {
      let resolved: { resolvedFile?: string; kind: 'direct' | 'unresolved' } = { kind: 'unresolved' };
      if (JS_TS_EXTS.has(ext)) {
        resolved = resolveJsTsSpecifier(file, imp.specifier, allFileSet, packageMap);
      } else if (PY_EXTS.has(ext)) {
        resolved = resolvePythonSpecifier(file, imp.specifier, allFileSet);
      } else if (JAVA_EXTS.has(ext)) {
        resolved = resolveJavaSpecifier(imp.specifier, javaClassToFile, javaPackageToFile);
      }

      if (resolved.kind === 'direct' && resolved.resolvedFile) {
        const targetModId = deriveModuleId(resolved.resolvedFile);
        const ref: ImportReference = {
          sourceFile: file,
          rawSpecifier: imp.specifier,
          resolvedTargetFile: resolved.resolvedFile,
          targetModuleId: targetModId,
          line: imp.line,
          kind: 'direct',
        };
        if (srcMod.importantImports.length < 30) srcMod.importantImports.push(ref);

        if (targetModId !== srcModId) {
          if (!srcMod.dependsOn.includes(targetModId)) srcMod.dependsOn.push(targetModId);
          const key = `${srcModId}->${targetModId}:direct`;
          const existing = edgeAgg.get(key) || {
            source: srcModId,
            target: targetModId,
            kind: 'direct' as const,
            refs: [],
          };
          if (existing.refs.length < 8) existing.refs.push(ref);
          edgeAgg.set(key, existing);
        }
      } else {
        unresolvedCount++;
        if (!srcMod.unresolvedImports.includes(imp.specifier) && srcMod.unresolvedImports.length < 20) {
          srcMod.unresolvedImports.push(imp.specifier);
        }
        if (srcMod.importantImports.length < 30) {
          srcMod.importantImports.push({
            sourceFile: file,
            rawSpecifier: imp.specifier,
            line: imp.line,
            kind: 'unresolved',
          });
        }
      }
    }
  }

  // Folder-based fallback when no supported language AST/imports produced cross-module edges
  const usedFolderFallback = supportedLangsFound.size === 0 || edgeAgg.size === 0;
  if (usedFolderFallback) {
    const modList = [...modulesMap.values()];
    for (const m of modList) {
      if (m.id === '(root)') continue;
      const parentPrefix = m.id.includes('/') ? m.id.split('/')[0] : null;
      if (parentPrefix) {
        for (const other of modList) {
          if (other.id !== m.id && other.id.startsWith(parentPrefix + '/') && m.id > other.id) {
            // Only infer structural sibling/parent grouping when explicitly marked as 'inferred'
            if (!m.inferredDependsOn.includes(other.id)) {
              m.inferredDependsOn.push(other.id);
              const key = `${m.id}->${other.id}:inferred`;
              if (!edgeAgg.has(key)) {
                edgeAgg.set(key, {
                  source: m.id,
                  target: other.id,
                  kind: 'inferred',
                  refs: [],
                });
              }
            }
          }
        }
      }
    }
  }

  // Populate dependedBy & primaryLanguage & responsibility
  const modules = [...modulesMap.values()]
    .sort((a, b) => b.fileCount - a.fileCount)
    .slice(0, 40);

  const keptIds = new Set(modules.map(m => m.id));
  for (const mod of modules) {
    mod.dependsOn = mod.dependsOn.filter(id => keptIds.has(id));
    mod.inferredDependsOn = mod.inferredDependsOn.filter(id => keptIds.has(id));
  }

  for (const mod of modules) {
    for (const target of mod.dependsOn) {
      const targetMod = modulesMap.get(target);
      if (targetMod && !targetMod.dependedBy.includes(mod.id)) {
        targetMod.dependedBy.push(mod.id);
      }
    }
    const langCounts = new Map<string, number>();
    for (const f of mod.files) {
      const l = detectLanguageFromPath(f);
      if (l !== 'Other') langCounts.set(l, (langCounts.get(l) || 0) + 1);
    }
    const topLang = [...langCounts.entries()].sort((a, b) => b[1] - a[1])[0];
    mod.primaryLanguage = topLang ? topLang[0] : 'Other';
    mod.responsibility = summarizeModuleResponsibility(mod);
  }

  layoutModules(modules);

  const edges: DependencyEdge[] = [];
  for (const [id, item] of edgeAgg.entries()) {
    if (!keptIds.has(item.source) || !keptIds.has(item.target)) continue;
    edges.push({
      id,
      source: item.source,
      target: item.target,
      kind: item.kind,
      weight: Math.max(1, item.refs.length),
      sampleImports: item.refs,
    });
  }

  return {
    defaultBranch,
    supportedLanguages: [...supportedLangsFound],
    usedFolderFallback,
    modules,
    edges,
    unresolvedCount,
  };
}
