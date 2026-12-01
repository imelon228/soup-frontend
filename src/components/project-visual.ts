import type { Project } from '../data/normalize.js';
import { dataNode, node } from '../lib/dom.js';
import { monogram } from '../lib/format.js';
import { makeSafeLink } from './links.js';
import { resolveImageSource } from '../lib/safe-url.js';

function makeMonogram(name: string): HTMLElement {
  return dataNode('div', monogram(name), 'project-visual__monogram');
}

function makeProjectVisual(project: Project, variant: 'card' | 'detail'): HTMLElement {
  const wrapper = node('div', `project-visual project-visual--${variant}`);
  wrapper.append(makeMonogram(project.name));
  if (!project.image) return wrapper;

  const source = resolveImageSource(project.image, window.location.href);
  if (source.src) {
    const image = node('img', 'project-visual__image');
    image.src = source.src;
    image.alt = project.name;
    image.dir = 'auto';
    image.decoding = 'async';
    image.addEventListener('error', () => {
      image.remove();
      wrapper.classList.add('has-image-error');
    }, { once: true });
    wrapper.append(image);
  } else if (source.externalLink) {
    const note = node('div', 'project-visual__external');
    note.append(dataNode('span', 'Image hosted elsewhere', 'project-visual__external-note'));
    note.append(makeSafeLink('Open image source', source.externalLink, 'text-link'));
    wrapper.append(note);
  } else {
    wrapper.append(dataNode('span', 'Image unavailable', 'project-visual__external-note'));
  }
  return wrapper;
}

export { makeProjectVisual };
