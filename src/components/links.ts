import type { SiteLink } from '../data/normalize.js';
import { add, dataNode, icon, node } from '../lib/dom.js';
import { parseSafeUrl } from '../lib/safe-url.js';

function makeSafeLink(label: string, rawUrl: string, className = 'text-link'): HTMLAnchorElement | HTMLSpanElement {
  const safe = parseSafeUrl(rawUrl);
  if (!safe) return dataNode('span', label, `${className} is-plain`);
  const anchor = dataNode('a', label, className);
  anchor.href = safe.href;
  if (safe.external) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
  return anchor;
}

function makeKindLink(link: SiteLink): HTMLElement {
  const item = node('div', 'resource-link');
  const glyph = icon(link.kind ?? 'other');
  const safe = parseSafeUrl(link.url);
  const content = makeSafeLink(link.label, link.url, 'resource-link__label');
  if (content instanceof HTMLAnchorElement) content.prepend(glyph);
  else {
    const label = node('span', 'resource-link__plain');
    add(label, glyph, content);
    item.append(label, dataNode('span', link.url, 'resource-link__url'));
    return item;
  }
  item.append(content);
  if (!safe) item.append(dataNode('span', link.url, 'resource-link__url'));
  return item;
}

export { makeSafeLink, makeKindLink };
