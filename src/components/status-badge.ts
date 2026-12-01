import { add, dataNode, node } from '../lib/dom.js';
import { statusPresentation } from '../lib/status.js';

function makeStatusBadge(status: string, note?: string): HTMLElement {
  const wrapper = node('div', 'status-wrap');
  const appearance = statusPresentation(status);
  const badge = node('span', `status-badge status-${appearance.key}`);
  add(badge, dataNode('span', appearance.icon, 'status-badge__icon'), dataNode('span', appearance.label, 'status-badge__label'));
  wrapper.append(badge);
  if (note) wrapper.append(dataNode('span', note, 'status-note'));
  return wrapper;
}

export { makeStatusBadge };
