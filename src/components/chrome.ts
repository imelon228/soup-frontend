import type { Company } from '../data/normalize.js';
import { dataNode, node } from '../lib/dom.js';
import { makeSafeLink } from './links.js';

function makeBrand(company: Company): HTMLElement {
  const brand = node('a', 'brand');
  brand.href = '#/';
  const mark = node('span', 'brand__mark');
  mark.setAttribute('aria-hidden', 'true');
  mark.append(node('span'), node('span'), node('span'));
  brand.append(mark, dataNode('span', company.name, 'brand__name'));
  return brand;
}

function scrollToSection(id: string): void {
  const scroll = (): void => {
    window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const currentHash = window.location.hash;
  if (!currentHash || currentHash === '#' || currentHash === '#/' || currentHash === '#/home') {
    scroll();
    return;
  }
  window.addEventListener('hashchange', scroll, { once: true });
  window.location.hash = '#/';
}

function makeNavLink(label: string, id: string): HTMLAnchorElement {
  const link = dataNode('a', label, 'site-nav__link');
  link.href = '#/';
  link.addEventListener('click', (event) => {
    event.preventDefault();
    scrollToSection(id);
  });
  return link;
}

function applyTheme(value: string): void {
  if (value === 'light' || value === 'dark') document.documentElement.dataset.theme = value;
  else document.documentElement.removeAttribute('data-theme');
  try {
    if (value === 'light' || value === 'dark') localStorage.setItem('site-theme', value);
    else localStorage.removeItem('site-theme');
  } catch {
    // Theme selection still applies for this page even when storage is blocked.
  }
}

function makeHeader(company: Company): HTMLElement {
  const header = node('header', 'site-header');
  const inner = node('div', 'site-header__inner');
  inner.append(makeBrand(company));

  const nav = node('nav', 'site-nav');
  nav.setAttribute('aria-label', 'Main navigation');
  nav.append(makeNavLink('Projects', 'projects-list'));
  if (company.about || company.email || company.links.length > 0) nav.append(makeNavLink('About', 'about'));
  const github = company.links.find((link) => link.kind === 'github');
  if (github) nav.append(makeSafeLink(github.label, github.url, 'site-nav__external'));
  inner.append(nav);

  const controls = node('div', 'site-header__controls');
  const themeLabel = node('label', 'theme-control');
  themeLabel.append(dataNode('span', 'Appearance', 'theme-control__label'));
  const select = node('select', 'theme-select');
  select.setAttribute('aria-label', 'Color theme');
  const options: Array<[string, string]> = [
    ['system', 'System'],
    ['light', 'Light'],
    ['dark', 'Dark']
  ];
  for (const [value, label] of options) {
    const option = node('option');
    option.value = value;
    option.textContent = label;
    select.append(option);
  }
  let initial = 'system';
  try {
    const saved = localStorage.getItem('site-theme');
    if (saved === 'light' || saved === 'dark') initial = saved;
  } catch {
    initial = 'system';
  }
  select.value = initial;
  select.addEventListener('change', () => applyTheme(select.value));
  themeLabel.append(select);
  controls.append(themeLabel);
  inner.append(controls);
  header.append(inner);
  return header;
}

function makeFooter(company: Company): HTMLElement {
  const footer = node('footer', 'site-footer');
  const inner = node('div', 'site-footer__inner');
  inner.append(dataNode('span', `© ${company.name}`, 'site-footer__copyright'));
  footer.append(inner);
  return footer;
}

export { makeHeader, makeFooter };
