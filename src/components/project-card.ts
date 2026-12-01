import type { Project } from '../data/normalize.js';
import { dataNode, node } from '../lib/dom.js';
import { makeStatusBadge } from './status-badge.js';
import { makeProjectVisual } from './project-visual.js';

function makeParentChip(project: Project, allProjects: Project[]): HTMLElement | undefined {
  if (!project.parent) return undefined;
  const wrapper = node('div', 'parent-chip');
  const label = node('span', 'parent-chip__label');
  label.textContent = 'Part of';
  wrapper.append(label);
  const parent = allProjects.find((candidate) => candidate.id === project.parent);
  if (parent && parent.id !== project.id) {
    const anchor = dataNode('a', parent.name, 'parent-chip__link');
    anchor.href = `#/projects/${encodeURIComponent(parent.id)}`;
    wrapper.append(anchor);
  } else {
    wrapper.append(dataNode('span', project.parent, 'parent-chip__missing'));
  }
  return wrapper;
}

function makeProjectCard(project: Project, allProjects: Project[], index = 1): HTMLElement {
  const card = node('article', `project-card${project.featured ? ' project-card--featured' : ''}`);
  const top = node('div', 'project-card__top');
  const indexLabel = dataNode('span', String(index).padStart(2, '0'), 'project-card__index');
  indexLabel.setAttribute('aria-hidden', 'true');
  top.append(indexLabel, makeProjectVisual(project, 'card'));
  const copy = node('div', 'project-card__copy');
  const title = node('h3', 'project-card__title');
  const titleLink = dataNode('a', project.name, 'project-title-link');
  titleLink.href = `#/projects/${encodeURIComponent(project.id)}`;
  title.append(titleLink);
  copy.append(title, makeStatusBadge(project.status, project.statusNote));
  if (project.tagline) copy.append(dataNode('p', project.tagline, 'project-card__tagline'));
  top.append(copy);
  card.append(top);

  if (project.summary) card.append(dataNode('p', project.summary, 'project-card__summary'));
  if (project.audience) {
    const audience = node('p', 'project-card__audience');
    audience.append(dataNode('strong', "Who it's for: ", 'project-card__audience-label'));
    audience.append(dataNode('span', project.audience));
    card.append(audience);
  }
  const parent = makeParentChip(project, allProjects);
  if (parent) card.append(parent);
  return card;
}

function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    const featured = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    if (featured !== 0) return featured;
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });
}

export { makeProjectCard, sortProjects };
