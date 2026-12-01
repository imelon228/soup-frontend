import type { Company, Project, SiteData } from '../data/normalize.js';
import { dataNode, node } from '../lib/dom.js';
import { makeFooter, makeHeader } from '../components/chrome.js';
import { makeKindLink, makeSafeLink } from '../components/links.js';
import { makeProjectCard, sortProjects } from '../components/project-card.js';
import { statusGroups, statusPresentation } from '../lib/status.js';
import { isEmailAddress } from '../lib/safe-url.js';
import { splitParagraphs } from '../lib/format.js';

function introSentence(paragraph: string): string {
  const sentence = paragraph.match(/^.*?[.!?。！？](?:[”’"')\]]*)?(?=\s|$)/u)?.[0];
  if (sentence) return sentence.trim();
  const characters = Array.from(paragraph);
  return characters.length > 160 ? `${characters.slice(0, 157).join('')}…` : paragraph;
}

function makeHero(company: Company, projects: Project[]): HTMLElement {
  const hero = node('section', 'hero');
  if ((company.tagline?.length ?? 0) > 125) hero.classList.add('hero--long');
  const copy = node('div', 'hero__copy');
  copy.append(dataNode('p', company.name, 'eyebrow hero__eyebrow'));
  copy.append(dataNode('h1', company.tagline ?? company.name, 'hero__title'));

  const firstParagraph = company.about ? splitParagraphs(company.about)[0] : undefined;
  if (firstParagraph) copy.append(dataNode('p', introSentence(firstParagraph), 'hero__description'));

  const actions = node('div', 'hero__actions');
  const cta = node('a', 'button button--primary hero__cta');
  cta.href = '#projects-list';
  cta.append(dataNode('span', 'See all projects'), dataNode('span', '↘', 'button__arrow'));
  cta.addEventListener('click', (event) => {
    event.preventDefault();
    document.querySelector('#projects-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  actions.append(cta);
  const github = company.links.find((link) => link.kind === 'github');
  if (github) actions.append(makeSafeLink(github.label, github.url, 'hero__secondary-link'));
  copy.append(actions);

  const counts = {
    total: projects.length,
    released: projects.filter((project) => project.status === 'released').length,
    beta: projects.filter((project) => project.status === 'beta').length,
    development: projects.filter((project) => project.status === 'in_development').length
  };
  const stats = node('div', 'hero-stats');
  const total = node('div', 'hero-stat hero-stat--total');
  total.append(dataNode('strong', String(counts.total), 'hero-stat__value'), dataNode('span', 'projects', 'hero-stat__label'));
  stats.append(total);
  const countItems: Array<[number, string]> = [
    [counts.released, 'available now'],
    [counts.beta, 'in beta'],
    [counts.development, 'in development']
  ];
  for (const [count, label] of countItems) {
    if (count === 0) continue;
    const item = node('div', 'hero-stat');
    item.append(dataNode('strong', String(count), 'hero-stat__value'), dataNode('span', label, 'hero-stat__label'));
    stats.append(item);
  }
  copy.append(stats);

  const side = node('aside', 'hero__side');
  const panel = node('div', 'hero-panel');
  const panelHead = node('div', 'hero-panel__head');
  panelHead.append(dataNode('span', 'The project landscape', 'hero-panel__eyebrow'));
  panelHead.append(dataNode('span', 'LIVE INDEX', 'hero-panel__stamp'));
  panel.append(panelHead);

  const panelTotal = node('div', 'hero-panel__total');
  panelTotal.append(dataNode('strong', String(projects.length).padStart(2, '0'), 'hero-panel__number'));
  panelTotal.append(dataNode('span', 'listed projects', 'hero-panel__total-label'));
  panel.append(panelTotal);

  const distribution = node('div', 'hero-panel__distribution');
  distribution.append(dataNode('span', 'Availability', 'hero-panel__distribution-title'));
  const distributionItems = statusGroups.map((group) => ({
    title: group.title,
    count: projects.filter((project) => statusPresentation(project.status).key === group.key).length,
    key: group.key
  })).filter((item) => item.count > 0);
  for (const item of distributionItems) {
    const row = node('div', `hero-panel__row hero-panel__row--${item.key}`);
    const label = node('div', 'hero-panel__row-label');
    label.append(dataNode('span', item.title), dataNode('strong', String(item.count).padStart(2, '0')));
    const track = node('div', 'hero-panel__track');
    const fill = node('span', 'hero-panel__fill');
    fill.style.width = `${projects.length > 0 ? (item.count / projects.length) * 100 : 0}%`;
    track.append(fill);
    row.append(label, track);
    distribution.append(row);
  }
  if (distributionItems.length === 0) {
    distribution.append(dataNode('p', 'Project information will appear here when available.', 'hero-panel__empty'));
  }
  panel.append(distribution);
  panel.append(dataNode('span', 'Open a project to explore its tools, audience and availability.', 'hero-panel__caption'));
  side.append(panel);
  hero.append(copy, side);
  return hero;
}

function makeSelect(labelText: string, name: string, options: Array<{ value: string; label: string }>): HTMLLabelElement {
  const label = node('label', 'filter-field');
  label.append(dataNode('span', labelText, 'filter-field__label'));
  const select = node('select', 'filter-select');
  select.name = name;
  select.setAttribute('aria-label', labelText);
  for (const item of options) {
    const option = node('option');
    option.value = item.value;
    option.textContent = item.label;
    select.append(option);
  }
  label.append(select);
  return label;
}

function matchesSearch(project: Project, search: string): boolean {
  if (!search) return true;
  const searchable = [
    project.id,
    project.name,
    project.status,
    project.tagline,
    project.summary,
    project.description,
    project.audience,
    project.category,
    project.statusNote,
    project.license,
    ...project.tags
  ].filter(Boolean).join(' ').toLocaleLowerCase();
  return searchable.includes(search);
}

function makeProjectGroups(projects: Project[]): HTMLElement {
  const section = node('section', 'project-index');
  section.id = 'projects-list';
  const headingRow = node('div', 'section-heading');
  const headingCopy = node('div');
  headingCopy.append(dataNode('p', 'The catalogue', 'eyebrow'), dataNode('h2', 'Explore the projects', 'section-heading__title'));
  headingRow.append(headingCopy);
  headingRow.append(dataNode('p', 'Every project, grouped by whether it is ready to use, open for testing, or still taking shape.', 'status-legend'));
  section.append(headingRow);

  const controls = node('div', 'catalogue-controls');
  const searchField = node('label', 'filter-field filter-field--search');
  searchField.append(dataNode('span', 'Search projects', 'filter-field__label'));
  const search = node('input', 'filter-input');
  search.type = 'search';
  search.name = 'project-search';
  search.placeholder = 'Search name, purpose, audience…';
  search.setAttribute('aria-label', 'Search projects by name, purpose, audience, or tag');
  searchField.append(search);
  controls.append(searchField);

  const statusOptions = [...new Set(projects.map((project) => project.status).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
    .map((status) => ({ value: status, label: statusPresentation(status).label }));
  const categoryOptions = [...new Set(projects.map((project) => project.category).filter((value): value is string => Boolean(value)))]
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
    .map((category) => ({ value: category, label: category }));
  const tagOptions = [...new Set(projects.flatMap((project) => project.tags))]
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
    .map((tag) => ({ value: tag, label: tag }));

  const statusSelect = makeSelect('Status', 'status', [{ value: '', label: 'All statuses' }, ...statusOptions].map((item) => item));
  const categorySelect = makeSelect('Category', 'category', [{ value: '', label: 'All categories' }, ...categoryOptions]);
  const tagSelect = makeSelect('Tag', 'tag', [{ value: '', label: 'All tags' }, ...tagOptions]);
  controls.append(statusSelect, categorySelect, tagSelect);

  const resultsRow = node('div', 'catalogue-results');
  const resultCount = dataNode('p', '', 'catalogue-results__count');
  resultCount.setAttribute('aria-live', 'polite');
  resultCount.setAttribute('aria-atomic', 'true');
  const reset = node('button', 'catalogue-reset');
  reset.type = 'button';
  reset.textContent = 'Clear filters';
  reset.hidden = true;
  resultsRow.append(resultCount, reset);
  section.append(controls, resultsRow);

  const groups = node('div', 'project-groups');
  section.append(groups);

  const renderGroups = (visibleProjects: Project[]): void => {
    groups.replaceChildren();
    for (const group of statusGroups) {
      const groupProjects = sortProjects(visibleProjects.filter((project) => statusPresentation(project.status).key === group.key));
      if (groupProjects.length === 0) continue;
      const groupSection = node('section', 'project-group');
      const groupHeading = node('div', 'project-group__heading');
      groupHeading.append(dataNode('h3', group.title, 'project-group__title'));
      groupHeading.append(dataNode('span', String(groupProjects.length).padStart(2, '0'), 'project-group__count'));
      groupHeading.append(dataNode('p', group.hint, 'project-group__hint'));
      groupSection.append(groupHeading);
      const cards = node('div', 'project-grid');
      groupProjects.forEach((project, index) => cards.append(makeProjectCard(project, projects, index + 1)));
      groupSection.append(cards);
      groups.append(groupSection);
    }
    if (visibleProjects.length === 0) {
      const empty = node('div', 'empty-state empty-state--filtered');
      empty.append(dataNode('span', 'NO MATCHES', 'eyebrow'), dataNode('h3', 'No projects match those filters'), dataNode('p', 'Try another search or clear one of the filters to see more projects.'));
      groups.append(empty);
    }
  };

  const update = (): void => {
    const needle = search.value.trim().toLocaleLowerCase();
    const selectedStatus = statusSelect.querySelector('select')?.value ?? '';
    const selectedCategory = categorySelect.querySelector('select')?.value ?? '';
    const selectedTag = tagSelect.querySelector('select')?.value ?? '';
    const visibleProjects = projects.filter((project) =>
      matchesSearch(project, needle)
      && (!selectedStatus || project.status === selectedStatus)
      && (!selectedCategory || project.category === selectedCategory)
      && (!selectedTag || project.tags.includes(selectedTag))
    );
    const filtering = needle !== '' || selectedStatus !== '' || selectedCategory !== '' || selectedTag !== '';
    resultCount.textContent = filtering ? `Showing ${visibleProjects.length} of ${projects.length} projects` : '';
    reset.hidden = !filtering;
    renderGroups(visibleProjects);
  };

  search.addEventListener('input', update);
  statusSelect.querySelector('select')?.addEventListener('change', update);
  categorySelect.querySelector('select')?.addEventListener('change', update);
  tagSelect.querySelector('select')?.addEventListener('change', update);
  reset.addEventListener('click', () => {
    search.value = '';
    if (statusSelect.querySelector('select')) statusSelect.querySelector('select')!.value = '';
    if (categorySelect.querySelector('select')) categorySelect.querySelector('select')!.value = '';
    if (tagSelect.querySelector('select')) tagSelect.querySelector('select')!.value = '';
    update();
    search.focus();
  });

  renderGroups(projects);
  return section;
}

function makeAbout(company: Company): HTMLElement | undefined {
  if (!company.about && !company.email && company.links.length === 0) return undefined;
  const section = node('section', 'about-section');
  section.id = 'about';
  const intro = node('div', 'about-section__intro');
  intro.append(dataNode('p', 'A little context', 'eyebrow'), dataNode('h2', 'About', 'section-heading__title'));
  section.append(intro);

  const body = node('div', 'about-section__body');
  if (company.about) {
    const paragraphs = node('div', 'prose');
    for (const paragraph of splitParagraphs(company.about)) paragraphs.append(dataNode('p', paragraph));
    body.append(paragraphs);
  }
  const contactAndLinks = node('div', 'about-resources');
  if (company.email) {
    const contact = node('div', 'about-contact');
    contact.append(dataNode('span', 'Contact', 'resource-heading'));
    if (isEmailAddress(company.email)) contact.append(makeSafeLink(company.email, `mailto:${company.email}`, 'text-link'));
    else contact.append(dataNode('span', company.email, 'text-link is-plain'));
    contactAndLinks.append(contact);
  }
  if (company.links.length > 0) {
    const links = node('div', 'about-links');
    links.append(dataNode('span', 'Elsewhere', 'resource-heading'));
    const list = node('div', 'resource-list');
    for (const link of company.links) list.append(makeKindLink(link));
    links.append(list);
    contactAndLinks.append(links);
  }
  body.append(contactAndLinks);
  section.append(body);
  return section;
}

function makeHome(data: SiteData): HTMLElement {
  const fragment = node('div', 'page page--home');
  fragment.append(makeHeader(data.company));
  const main = node('main', 'main-container');
  main.id = 'main';
  main.append(makeHero(data.company, data.projects));
  main.append(makeProjectGroups(data.projects));
  const about = makeAbout(data.company);
  if (about) main.append(about);
  fragment.append(main, makeFooter(data.company));
  return fragment;
}

export { makeHome };
