import type { Project, SiteData } from '../data/normalize.js';
import { dataNode, node } from '../lib/dom.js';
import { makeFooter, makeHeader } from '../components/chrome.js';
import { makeKindLink } from '../components/links.js';
import { makeStatusBadge } from '../components/status-badge.js';
import { makeProjectVisual } from '../components/project-visual.js';
import { formatUtcDate, splitParagraphs } from '../lib/format.js';

function makeDetailList(items: Array<{ label: string; value: string | Node }>): HTMLElement | undefined {
  if (items.length === 0) return undefined;
  const list = node('dl', 'detail-list');
  for (const item of items) {
    const row = node('div', 'detail-list__row');
    row.append(dataNode('dt', item.label));
    const value = node('dd');
    if (typeof item.value === 'string') {
      const text = dataNode('span', item.value);
      value.append(text);
    } else value.append(item.value);
    row.append(value);
    list.append(row);
  }
  return list;
}

function makeDescription(value?: string): HTMLElement | undefined {
  if (!value) return undefined;
  const section = node('section', 'detail-section detail-description');
  section.append(dataNode('h2', 'About this project', 'detail-section__title'));
  const prose = node('div', 'prose');
  for (const paragraph of splitParagraphs(value)) prose.append(dataNode('p', paragraph));
  section.append(prose);
  return section;
}

function makeInstall(value: string): HTMLElement {
  const section = node('section', 'detail-section install-section');
  section.append(dataNode('h2', 'Get started', 'detail-section__title'));
  const codeWrap = node('div', 'install-code');
  const code = dataNode('code', value, 'install-code__command');
  codeWrap.append(code);
  const actions = node('div', 'install-code__actions');
  const copyButton = node('button', 'button button--secondary copy-button');
  copyButton.type = 'button';
  copyButton.append(dataNode('span', 'Copy command'));
  const live = node('span', 'visually-hidden');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  copyButton.addEventListener('click', async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      const temporary = node('textarea');
      temporary.value = value;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed';
      temporary.style.insetInlineStart = '-9999px';
      document.body.append(temporary);
      temporary.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      temporary.remove();
    }
    live.textContent = copied ? 'Copied' : 'Copy failed. Select the command to copy it.';
    copyButton.querySelector('span')!.textContent = copied ? 'Copied' : 'Try again';
  });
  actions.append(copyButton, live);
  codeWrap.append(actions);
  section.append(codeWrap);
  return section;
}

function makeHighlights(project: Project): HTMLElement | undefined {
  if (project.highlights.length === 0) return undefined;
  const section = node('section', 'detail-section');
  section.append(dataNode('h2', 'At a glance', 'detail-section__title'));
  const grid = node('div', 'highlight-grid');
  for (const highlight of project.highlights) {
    const tile = node('div', 'highlight-tile');
    if (highlight.value) tile.append(dataNode('strong', highlight.value, 'highlight-tile__value'));
    if (highlight.label) tile.append(dataNode('span', highlight.label, 'highlight-tile__label'));
    grid.append(tile);
  }
  section.append(grid);
  return section;
}

function makeFeatures(project: Project): HTMLElement | undefined {
  if (project.features.length === 0) return undefined;
  const section = node('section', 'detail-section');
  section.append(dataNode('h2', 'What it does', 'detail-section__title'));
  const grid = node('div', 'feature-grid');
  for (const feature of project.features) {
    const tile = node('article', 'feature-tile');
    if (feature.title) tile.append(dataNode('h3', feature.title, 'feature-tile__title'));
    if (feature.text) tile.append(dataNode('p', feature.text, 'feature-tile__text'));
    grid.append(tile);
  }
  section.append(grid);
  return section;
}

function makeProjectResources(project: Project): HTMLElement | undefined {
  if (project.links.length === 0) return undefined;
  const section = node('section', 'detail-section resources-section');
  section.append(dataNode('h2', 'Resources', 'detail-section__title'));
  const list = node('div', 'resource-list resource-list--detail');
  for (const link of project.links) list.append(makeKindLink(link));
  section.append(list);
  return section;
}

function makeProjectDetails(project: Project, projects: Project[]): HTMLElement | undefined {
  const values: Array<{ label: string; value: string | Node }> = [];
  if (project.status) values.push({ label: 'Status value', value: project.status });
  if (project.category) values.push({ label: 'Category', value: project.category });
  if (project.tags.length > 0) {
    const tags = node('div', 'tag-list');
    for (const tag of project.tags) tags.append(dataNode('span', tag, 'tag-pill'));
    values.push({ label: 'Tags', value: tags });
  }
  if (project.license) values.push({ label: 'License', value: project.license });
  if (project.updated) {
    const formatted = formatUtcDate(project.updated);
    const time = dataNode('time', formatted.label);
    if (formatted.dateTime) time.dateTime = formatted.dateTime;
    values.push({ label: 'Updated', value: time });
  }
  values.push({ label: 'Project ID', value: project.id });
  if (project.parent) {
    const parent = projects.find((candidate) => candidate.id === project.parent);
    if (parent && parent.id !== project.id) {
      const link = dataNode('a', parent.name, 'text-link');
      link.href = `#/projects/${encodeURIComponent(parent.id)}`;
      values.push({ label: 'Parent project', value: link });
    } else {
      values.push({ label: 'Parent project', value: project.parent });
    }
  }
  const children = projects.filter((candidate) => candidate.parent === project.id && candidate.id !== project.id);
  if (children.length > 0) {
    const links = node('div', 'child-list');
    for (const child of children) {
      const link = dataNode('a', child.name, 'text-link');
      link.href = `#/projects/${encodeURIComponent(child.id)}`;
      links.append(link);
    }
    values.push({ label: 'Child projects', value: links });
  }
  if (project.featured !== undefined) values.push({ label: 'Featured', value: project.featured ? 'Yes' : 'No' });
  if (project.image) values.push({ label: 'Image', value: project.image });
  const list = makeDetailList(values);
  if (!list) return undefined;
  const section = node('section', 'detail-section project-details');
  section.append(dataNode('h2', 'Project details', 'detail-section__title'), list);
  return section;
}

function makeProjectPage(project: Project, data: SiteData): HTMLElement {
  const page = node('div', 'page page--detail');
  page.append(makeHeader(data.company));
  const main = node('main', 'main-container detail-container');
  main.id = 'main';
  const back = dataNode('a', '← All projects', 'back-link');
  back.href = '#/';
  main.append(back);

  const hero = node('section', 'detail-hero');
  hero.append(makeProjectVisual(project, 'detail'));
  const copy = node('div', 'detail-hero__copy');
  if (project.category) copy.append(dataNode('p', project.category, 'eyebrow'));
  copy.append(dataNode('h1', project.name, 'detail-hero__title'), makeStatusBadge(project.status, project.statusNote));
  if (project.tagline) copy.append(dataNode('p', project.tagline, 'detail-hero__tagline'));
  if (project.summary) copy.append(dataNode('p', project.summary, 'detail-hero__summary'));
  if (project.audience) {
    const audience = node('p', 'detail-hero__audience');
    audience.append(dataNode('strong', "Who it's for: "));
    audience.append(dataNode('span', project.audience));
    copy.append(audience);
  }
  hero.append(copy);
  main.append(hero);

  if (project.install) main.append(makeInstall(project.install));
  const highlights = makeHighlights(project);
  if (highlights) main.append(highlights);
  const description = makeDescription(project.description);
  if (description) main.append(description);
  const features = makeFeatures(project);
  if (features) main.append(features);
  const resources = makeProjectResources(project);
  if (resources) main.append(resources);
  const details = makeProjectDetails(project, data.projects);
  if (details) main.append(details);
  page.append(main, makeFooter(data.company));
  return page;
}

export { makeProjectPage };
