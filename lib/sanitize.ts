/**
 * Input sanitization and XSS defense utilities.
 */

/**
 * Strips HTML tags, javascript: pseudo-protocols, event handlers, and control characters.
 */
export function sanitizeString(input: unknown): string {
  if (typeof input !== 'string') return '';
  
  return input
    // Remove null bytes and dangerous control characters
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Strip script / iframe / object / embed tags and contents
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    // Strip other HTML tags
    .replace(/<\/?[a-z][a-z0-9]*\b[^>]*>/gi, '')
    // Strip javascript: pseudo-protocol
    .replace(/javascript:/gi, '')
    // Strip inline event attributes like onerror=, onclick=
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

/**
 * Validates and sanitizes internal redirection paths to prevent Open Redirect attacks.
 * Only allows relative paths starting with a single forward slash.
 */
export function sanitizeRedirectPath(url: string | null | undefined, fallback: string = '/dashboard'): string {
  if (!url || typeof url !== 'string') return fallback;

  const trimmed = url.trim();

  // Reject URLs that contain protocol schemes (http:, https:, etc.)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return fallback;
  }

  // Reject protocol-relative URLs (//example.com) and backslash tricks (/\example.com or \\example.com)
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\') || trimmed.startsWith('\\\\')) {
    return fallback;
  }

  // Must begin with a single forward slash
  if (!trimmed.startsWith('/')) {
    return fallback;
  }

  return trimmed;
}
