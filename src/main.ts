import { loadSite } from './data/load.js';
import type { SiteData } from './data/normalize.js';
import { routeFromHash } from './router.js';
import { makeHome } from './views/Home.js';
import { makeProjectPage } from './views/Project.js';
import { makeError, makeNotFound } from './views/NotFound.js';

const rootElement = document.querySelector<HTMLElement>('#app');
if (!rootElement) throw new Error('The application root element is missing.');
const root: HTMLElement = rootElement;

function setMeta(title: string, description: string): void {
  document.title = title;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (meta) meta.content = description.slice(0, 300);
}

function render(data: SiteData, moveFocus: boolean): void {
  const route = routeFromHash();
  let page: HTMLElement;
  if (route.kind === 'home') {
    page = makeHome(data);
    setMeta(data.company.name, data.company.tagline ?? data.company.about ?? 'Explore the projects.');
  } else if (route.kind === 'project') {
    const project = data.projects.find((candidate) => candidate.id === route.id);
    if (project) {
      page = makeProjectPage(project, data);
      setMeta(`${project.name} — ${data.company.name}`, project.summary ?? project.tagline ?? project.name);
    } else {
      page = makeNotFound(data.company, route.id);
      setMeta(`Project not found — ${data.company.name}`, 'The requested project could not be found.');
    }
  } else {
    page = makeNotFound(data.company, route.id);
    setMeta(`Project not found — ${data.company.name}`, 'The requested project could not be found.');
  }
  root.replaceChildren(page);
  if (moveFocus) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const heading = page.querySelector<HTMLElement>('h1');
    heading?.setAttribute('tabindex', '-1');
    heading?.classList.add('route-focus');
    heading?.focus({ preventScroll: true });
  }
}

async function start(): Promise<void> {
  try {
    const data = await loadSite();
    render(data, false);
    window.addEventListener('hashchange', () => render(data, true));
  } catch (error) {
    root.replaceChildren(makeError(error));
  }
}

void start();
