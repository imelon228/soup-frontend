import { normalizeSite, type SiteData } from './normalize.js';

export async function loadSite(): Promise<SiteData> {
  const response = await fetch('./site.json', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`The site data could not be loaded (HTTP ${response.status}).`);
  }
  const payload: unknown = await response.json();
  return normalizeSite(payload);
}
