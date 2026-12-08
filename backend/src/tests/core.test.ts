import test from 'node:test';
import assert from 'node:assert/strict';
import { validateGitHubUrl, UrlValidationError } from '../utils/urlValidator.js';
import { deriveModuleId } from '../services/dependencyAnalyzer.js';
import { getResolvedLlmConfig } from '../config.js';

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
