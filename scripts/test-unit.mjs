import assert from 'node:assert/strict';
import { normalizeSite, textValue } from '../.build/data/normalize.js';
import { isEmailAddress, parseSafeUrl, resolveImageSource } from '../.build/lib/safe-url.js';

assert.equal(textValue('  trimmed  '), 'trimmed');
assert.equal(textValue(17), '17');
assert.equal(textValue(Number.NaN), undefined);
assert.equal(textValue(true), undefined);

const normalized = normalizeSite({
  company: { name: 'Example', tagline: 5 },
  projects: [{
    id: 'project', name: '<b>Plain text</b>', status: 'sunset_2027', summary: 12,
    tags: ['one', 'one', ' two ', null, 3], featured: false,
    links: [{ label: 'unsafe', url: 'javascript:alert(1)' }]
  }]
});
assert.equal(normalized.company.tagline, '5');
assert.equal(normalized.projects[0]?.name, '<b>Plain text</b>');
assert.equal(normalized.projects[0]?.summary, '12');
assert.deepEqual(normalized.projects[0]?.tags, ['one', 'two', '3']);
assert.equal(normalized.projects[0]?.featured, false);
assert.equal(normalized.projects[0]?.status, 'sunset_2027');
assert.equal(normalized.projects[0]?.links[0]?.url, 'javascript:alert(1)');

const duplicateAndPartial = normalizeSite({
  company: { name: 'Example' },
  projects: [
    { id: 'same', name: 'First', status: 'released', highlights: [{ value: 'Value only' }], features: [{ title: 'Title only' }] },
    { id: 'same', name: 'Duplicate', status: 'beta' },
    { id: 'bad-status', name: 'Bad status', status: 2 },
    null
  ]
});
assert.equal(duplicateAndPartial.projects.length, 1);
assert.equal(duplicateAndPartial.projects[0]?.name, 'First');
assert.deepEqual(duplicateAndPartial.projects[0]?.highlights, [{ value: 'Value only' }]);
assert.deepEqual(duplicateAndPartial.projects[0]?.features, [{ title: 'Title only' }]);

for (const unsafe of ['javascript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,hi', 'relative/path', '']) {
  assert.equal(parseSafeUrl(unsafe), undefined, `${JSON.stringify(unsafe)} must be rejected`);
}
assert.equal(parseSafeUrl('https://example.com')?.external, true);
assert.equal(parseSafeUrl('mailto:hello@example.com')?.email, true);
assert.equal(parseSafeUrl('mailto:not-an-email'), undefined);
assert.equal(isEmailAddress('hello@example.com'), true);
assert.equal(isEmailAddress('not-an-email'), false);
assert.equal(resolveImageSource('images/logo.svg', 'http://127.0.0.1:8000/#/projects/example').src, 'http://127.0.0.1:8000/images/logo.svg');
assert.equal(resolveImageSource('https://cdn.example.test/logo.svg', 'http://127.0.0.1:8000/').src, undefined);
assert.equal(resolveImageSource('javascript:alert(1)', 'http://127.0.0.1:8000/').src, undefined);

assert.throws(() => normalizeSite(null), /JSON object/);
assert.throws(() => normalizeSite({ company: { name: 'Example' }, projects: null }), /projects array/);

console.log('All dependency-free unit assertions passed.');
