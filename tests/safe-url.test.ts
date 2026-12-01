import { describe, expect, it } from 'vitest';
import { isEmailAddress, parseSafeUrl, resolveImageSource } from '../src/lib/safe-url.js';

describe('parseSafeUrl', () => {
  it.each([
    'javascript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'images/docs.html',
    './relative/path',
    '//example.com/path',
    '',
    '   '
  ])('rejects unsafe or non-absolute URL: %s', (value) => {
    expect(parseSafeUrl(value)).toBeUndefined();
  });

  it('allows HTTP and HTTPS URLs', () => {
    expect(parseSafeUrl('https://example.com/docs')).toMatchObject({ external: true, email: false });
    expect(parseSafeUrl('http://example.com')).toMatchObject({ external: true, email: false });
  });

  it('allows valid mailto URLs only', () => {
    expect(parseSafeUrl('mailto:hello@example.com')).toMatchObject({ external: false, email: true });
    expect(parseSafeUrl('mailto:not-an-email')).toBeUndefined();
  });
});

describe('isEmailAddress', () => {
  it('recognizes a basic address shape', () => {
    expect(isEmailAddress('hello@example.com')).toBe(true);
    expect(isEmailAddress('bad-address')).toBe(false);
  });
});

describe('resolveImageSource', () => {
  const base = 'http://127.0.0.1:8000/#/projects/example';

  it('resolves relative images against the site root', () => {
    expect(resolveImageSource('images/logo.svg', base).src).toBe('http://127.0.0.1:8000/images/logo.svg');
  });

  it('loads absolute URLs from the same origin', () => {
    expect(resolveImageSource('http://127.0.0.1:8000/images/logo.svg', base).src).toBe('http://127.0.0.1:8000/images/logo.svg');
  });

  it('does not automatically request cross-origin images', () => {
    expect(resolveImageSource('https://images.example.com/logo.svg', base)).toEqual({
      externalLink: 'https://images.example.com/logo.svg'
    });
  });

  it('rejects javascript and data image sources', () => {
    expect(resolveImageSource('javascript:alert(1)', base)).toEqual({});
    expect(resolveImageSource('data:image/svg+xml,hello', base)).toEqual({});
  });
});
