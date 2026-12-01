export interface SafeLink {
  href: string;
  external: boolean;
  email: boolean;
}

export function parseSafeUrl(raw: string): SafeLink | undefined {
  const candidate = raw.trim();
  if (!candidate || /[\u0000-\u0020]/.test(candidate)) return undefined;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return { href: parsed.href, external: true, email: false };
    }
    if (parsed.protocol === 'mailto:' && /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(candidate)) {
      return { href: parsed.href, external: false, email: true };
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function isEmailAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export interface LocalImageSource {
  src?: string;
  externalLink?: string;
}

export function resolveImageSource(raw: string, baseUrl: string): LocalImageSource {
  const candidate = raw.trim();
  if (!candidate || candidate.startsWith('//')) return {};

  try {
    const base = new URL('./', baseUrl);
    let resolved: URL;
    try {
      resolved = new URL(candidate);
    } catch {
      if (/^[a-z][a-z\d+.-]*:/i.test(candidate)) return {};
      resolved = new URL(candidate, base);
    }

    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return {};
    if (resolved.origin !== base.origin) {
      return { externalLink: resolved.href };
    }
    if (!resolved.pathname.startsWith(base.pathname)) return {};
    return { src: resolved.href };
  } catch {
    return {};
  }
}
