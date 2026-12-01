

function routeFromHash(): { kind: 'home' } | { kind: 'project'; id: string } | { kind: 'not-found'; id: string } {
  const hash = window.location.hash;
  if (!hash || hash === '#' || hash === '#/' || hash === '#/home') return { kind: 'home' };
  const match = hash.match(/^#\/projects\/(.+)$/);
  if (!match) return { kind: 'not-found', id: '' };
  try {
    return { kind: 'project', id: decodeURIComponent(match[1] ?? '') };
  } catch {
    return { kind: 'not-found', id: match[1] ?? '' };
  }
}

export { routeFromHash };
