import { describe, expect, it } from 'vitest';
import { normalizeSite, textValue } from '../src/data/normalize.js';

describe('textValue', () => {
  it('trims strings and converts finite numbers to text', () => {
    expect(textValue('  hello  ')).toBe('hello');
    expect(textValue(42)).toBe('42');
    expect(textValue(3.5)).toBe('3.5');
  });

  it('omits whitespace, non-finite numbers, booleans, and objects', () => {
    expect(textValue('  ')).toBeUndefined();
    expect(textValue(Number.NaN)).toBeUndefined();
    expect(textValue(true)).toBeUndefined();
    expect(textValue({ value: 'not text' })).toBeUndefined();
  });
});

describe('normalizeSite', () => {
  it('keeps unknown statuses, converts numbers, deduplicates tags, and preserves false', () => {
    const result = normalizeSite({
      company: { name: 'Example', tagline: 7 },
      projects: [{
        id: 'tool', name: 'Tool', status: 'sunset_2027', summary: 12,
        tags: ['one', 'one', ' two ', null, 3], featured: false,
        links: [{ label: 'Unsafe', url: 'javascript:alert(1)' }, { label: 'Docs', url: 'https://example.com' }]
      }]
    });

    expect(result.company.tagline).toBe('7');
    expect(result.projects[0]).toMatchObject({
      id: 'tool', name: 'Tool', status: 'sunset_2027', summary: '12',
      tags: ['one', 'two', '3'], featured: false
    });
    expect(result.projects[0]?.links).toHaveLength(2);
  });

  it('ignores malformed optional fields and duplicate project ids', () => {
    const result = normalizeSite({
      company: { name: 'Example', about: null, links: 'not an array' },
      projects: [
        { id: 'bare', name: 'Bare', status: 'released', summary: null },
        { id: 'bare', name: 'Duplicate', status: 'beta' },
        { id: 'invalid', name: 'Wrong status type', status: 2 },
        null
      ]
    });
    expect(result.projects.map((project) => project.id)).toEqual(['bare', 'invalid']);
    expect(result.projects[0]).toMatchObject({ id: 'bare', name: 'Bare', status: 'released' });
    // A status of the wrong type is shown as "not stated" instead of dropping the project.
    expect(result.projects[1]).toMatchObject({ id: 'invalid', status: '' });
    expect(result.projects[0]?.summary).toBeUndefined();
    expect(result.company.about).toBeUndefined();
    expect(result.company.links).toEqual([]);
  });


  it('never loses a project over a missing name or status', () => {
    const result = normalizeSite({
      company: { name: 'Example' },
      projects: [{ id: 'only-id' }, { id: 'blank', name: '   ', status: '  ' }]
    });
    expect(result.projects.map((project) => [project.id, project.name, project.status])).toEqual([
      ['only-id', 'only-id', ''],
      ['blank', 'blank', '']
    ]);
  });

  it('keeps partial highlights and features when one field is present', () => {
    const result = normalizeSite({
      company: { name: 'Example' },
      projects: [{
        id: 'partial',
        name: 'Partial project',
        status: 'released',
        highlights: [
          { value: 'Only a value' },
          { label: 'Only a label' },
          { value: null, label: '  ' }
        ],
        features: [
          { title: 'Only a title' },
          { text: 'Only explanatory text' },
          { title: null, text: '  ' }
        ]
      }]
    });

    expect(result.projects[0]?.highlights).toEqual([
      { value: 'Only a value' },
      { label: 'Only a label' }
    ]);
    expect(result.projects[0]?.features).toEqual([
      { title: 'Only a title' },
      { text: 'Only explanatory text' }
    ]);
  });

  it('rejects invalid top-level shapes', () => {
    expect(() => normalizeSite(null)).toThrow(/JSON object/);
    expect(() => normalizeSite({ company: { name: 'Example' }, projects: null })).toThrow(/projects array/);
    expect(() => normalizeSite({ company: {}, projects: [] })).toThrow(/company name/);
  });
});
