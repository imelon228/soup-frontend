import type { Company } from '../data/normalize.js';
import { dataNode, node } from '../lib/dom.js';
import { makeFooter, makeHeader } from '../components/chrome.js';

function makeNotFound(company: Company, routeId: string): HTMLElement {
  const page = node('div', 'page page--not-found');
  page.append(makeHeader(company));
  const main = node('main', 'main-container not-found');
  main.id = 'main';
  main.append(dataNode('p', 'Project lookup', 'eyebrow'), dataNode('h1', 'Project not found', 'not-found__title'));
  main.append(dataNode('p', `No project matches “${routeId}”. The link may be out of date or the project may have been removed.`, 'not-found__text'));
  const back = dataNode('a', 'Return to all projects', 'button button--primary');
  back.href = '#/';
  main.append(back);
  page.append(main, makeFooter(company));
  return page;
}

function makeError(error: unknown): HTMLElement {
  const page = node('div', 'page page--error');
  const main = node('main', 'main-container error-state');
  main.id = 'main';
  main.append(dataNode('p', 'Unable to open the site', 'eyebrow'), dataNode('h1', 'The project catalogue could not be loaded.', 'error-state__title'));
  const message = error instanceof Error ? error.message : 'The site data could not be read.';
  main.append(dataNode('p', message, 'error-state__text'));
  const retry = node('button', 'button button--primary');
  retry.type = 'button';
  retry.textContent = 'Try again';
  retry.addEventListener('click', () => window.location.reload());
  main.append(retry);
  page.append(main);
  return page;
}

export { makeNotFound, makeError };
