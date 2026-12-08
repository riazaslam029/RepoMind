import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { validateGitHubUrl, UrlValidationError } from '../utils/urlValidator.js';
import { deriveModuleId } from '../services/dependencyAnalyzer.js';
import { getResolvedLlmConfig } from '../config.js';
import { getRepoClonePath, resolveRepoFilePath } from '../services/repoCache.js';

test('validateGitHubUrl accepts valid public GitHub URLs and /tree/branch', () => {
  const basic = validateGitHubUrl('https://github.com/JosephDoUrden/Book-Store-Project');
  assert.equal(basic.owner, 'JosephDoUrden');
  assert.equal(basic.repo, 'Book-Store-Project');
  assert.equal(basic.canonicalUrl, 'https://github.com/JosephDoUrden/Book-Store-Project');

  const withBranch = validateGitHubUrl('https://github.com/upstash/jstack/tree/main');
  assert.equal(withBranch.owner, 'upstash');
  assert.equal(withBranch.repo, 'jstack');
  assert.equal(withBranch.requestedBranch, 'main');
});

test('validateGitHubUrl rejects non-HTTPS, non-GitHub, SSRF, credentials, and injection attempts', () => {
  const badInputs = [
    '',
    'http://github.com/owner/repo',
    'file:///etc/passwd',
    'ssh://git@github.com/owner/repo.git',
    'https://gitlab.com/owner/repo',
    'https://127.0.0.1/owner/repo',
    'https://user:pass@github.com/owner/repo',
    'https://github.com/owner/../etc',
    'https://github.com/owner/repo;rm -rf /',
    'https://github.com/onlyowner',
    'https://github.com/owner/repo/blob/main/README.md',
  ];

  for (const input of badInputs) {
    assert.throws(() => validateGitHubUrl(input), UrlValidationError, `Should reject: ${input}`);
  }
});

test('deriveModuleId groups files into logical modules cleanly', () => {
  assert.equal(deriveModuleId('README.md'), '(root)');
  assert.equal(deriveModuleId('server/routes/books.js'), 'server/routes');
  assert.equal(deriveModuleId('client/src/pages/CatalogPage.jsx'), 'client/src/pages');
  assert.equal(deriveModuleId('packages/jstack/src/io.ts'), 'packages/jstack');
});

test('getResolvedLlmConfig returns a valid provider configuration', () => {
  const resolved = getResolvedLlmConfig();
  assert.ok(['gemini', 'openai-compatible', 'anthropic', 'deterministic'].includes(resolved.provider));
  assert.equal(typeof resolved.model, 'string');
});

test('resolveRepoFilePath allows in-repository files and rejects traversal and escaping symlinks', async t => {
  const suffix = crypto.randomUUID();
  const repoId = `path-test-${suffix}`;
  const outsideId = `path-test-outside-${suffix}`;
  const repoPath = getRepoClonePath(repoId);
  const outsidePath = getRepoClonePath(outsideId);

  try {
    await fs.mkdir(repoPath, { recursive: true });
    await fs.mkdir(outsidePath, { recursive: true });
    const insideFile = path.join(repoPath, 'README.md');
    const outsideFile = path.join(outsidePath, 'secret.txt');
    await fs.writeFile(insideFile, 'repository content');
    await fs.writeFile(outsideFile, 'outside content');

    assert.equal(await resolveRepoFilePath(repoId, 'README.md'), await fs.realpath(insideFile));
    await assert.rejects(resolveRepoFilePath(repoId, '../outside/secret.txt'), /Unsafe file path rejected/);

    try {
      await fs.symlink(
        outsidePath,
        path.join(repoPath, 'external-link'),
        process.platform === 'win32' ? 'junction' : 'dir'
      );
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === 'EPERM' || code === 'EACCES' || code === 'ENOSYS') {
        t.skip('This environment does not permit creating symbolic links');
        return;
      }
      throw error;
    }

    await assert.rejects(
      resolveRepoFilePath(repoId, 'external-link/secret.txt'),
      /Repository symlink escapes the clone/
    );
  } finally {
    await fs.rm(repoPath, { recursive: true, force: true });
    await fs.rm(outsidePath, { recursive: true, force: true });
  }
});
