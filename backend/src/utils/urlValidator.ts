export interface ParsedGitHubUrl {
  owner: string;
  repo: string;
  canonicalUrl: string;
  cloneUrl: string;
  requestedBranch?: string;
  repoId: string;
}

const VALID_SEGMENT = /^[A-Za-z0-9_.-]+$/;

/**
 * Strictly validates a public GitHub HTTPS URL.
 * Rejects arbitrary protocols, embedded credentials, SSRF hostnames, path traversal,
 * and shell metacharacters.
 */
export function validateGitHubUrl(rawInput: string): ParsedGitHubUrl {
  if (typeof rawInput !== 'string') {
    throw new UrlValidationError('Repository URL must be a string.');
  }

  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 300) {
    throw new UrlValidationError('Enter a valid public GitHub HTTPS URL (e.g. https://github.com/owner/repo).');
  }

  // Reject any whitespace, control chars, or shell metacharacters up front
  if (/[\s\0`$|;&<>\\]/.test(trimmed)) {
    throw new UrlValidationError('Repository URL contains invalid characters.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new UrlValidationError('Invalid URL format. Expected https://github.com/owner/repo.');
  }

  if (parsed.protocol !== 'https:') {
    throw new UrlValidationError('Only HTTPS GitHub URLs are permitted.');
  }

  if (parsed.hostname.toLowerCase() !== 'github.com') {
    throw new UrlValidationError('Only public github.com repositories are supported.');
  }

  if (parsed.username || parsed.password || parsed.port) {
    throw new UrlValidationError('URLs with embedded credentials or custom ports are not allowed.');
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length < 2) {
    throw new UrlValidationError('URL must include both repository owner and name (https://github.com/owner/repo).');
  }

  const owner = segments[0];
  let repo = segments[1].replace(/\.git$/i, '');

  if (
    !VALID_SEGMENT.test(owner) ||
    !VALID_SEGMENT.test(repo) ||
    owner === '.' ||
    owner === '..' ||
    repo === '.' ||
    repo === '..' ||
    owner.includes('..') ||
    repo.includes('..')
  ) {
    throw new UrlValidationError('Invalid GitHub owner or repository name.');
  }

  let requestedBranch: string | undefined;
  if (segments.length >= 4 && segments[2] === 'tree') {
    const branchParts = segments.slice(3);
    const branch = branchParts.join('/');
    if (!branch || branch.includes('..') || !/^[A-Za-z0-9_.\-/]+$/.test(branch)) {
      throw new UrlValidationError('Invalid branch name in GitHub URL.');
    }
    requestedBranch = branch;
  } else if (segments.length > 2) {
    // Allow /blob/... or trailing slash only if harmless? Better to reject unknown subpaths cleanly or accept only /tree/<branch>
    if (segments[2] !== 'tree') {
      throw new UrlValidationError('Please enter the main repository URL (https://github.com/owner/repo) or a /tree/branch URL.');
    }
  }

  const canonicalUrl = `https://github.com/${owner}/${repo}`;
  const cloneUrl = `${canonicalUrl}.git`;
  const repoId = `${owner.toLowerCase()}__${repo.toLowerCase()}`.replace(/[^a-z0-9_-]/g, '_');

  return { owner, repo, canonicalUrl, cloneUrl, requestedBranch, repoId };
}

export class UrlValidationError extends Error {
  readonly code = 'INVALID_URL' as const;
  constructor(message: string) {
    super(message);
    this.name = 'UrlValidationError';
  }
}
