import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function repeatedWord(prefix, length) {
  return (prefix + 'x'.repeat(Math.max(0, length - prefix.length))).slice(0, length);
}

export function createFortyProjectDataset() {
  const projects = Array.from({ length: 40 }, (_, index) => {
    const number = String(index + 1).padStart(2, '0');
    const projectName = `Tool ${number} ${repeatedWord('N', 108)}`.slice(0, 120);
    const status = ['released', 'beta', 'in_development', 'archived', 'sunset_2027'][index % 5];
    const project = {
      id: `stress-project-${number}`,
      name: projectName,
      status,
      tagline: `A practical workflow for teams building and reviewing local AI systems. ${repeatedWord('tagline', 140)}`.slice(0, 200),
      summary: `Project ${number} helps people understand, check, and use a small part of their work without requiring specialist knowledge. ${repeatedWord('summary', 480)}`.slice(0, 600),
      description: `This is a generated verification record for project ${number}. It exercises long text, layout wrapping, and paragraph rendering.\n\n${repeatedWord('UnbrokenText', 387)}`,
      audience: 'Small teams, independent developers, and people exploring open tools.',
      status_note: index % 2 === 0 ? `Build ${number}` : '',
      category: index % 3 === 0 ? 'Developer tools' : 'Research',
      tags: ['Generated', 'Stress test', 'Generated'],
      license: 'Apache-2.0',
      install: index % 4 === 0 ? `tool install stress-project-${number}` : '',
      links: index === 0 ? [
        { kind: 'docs', label: 'Safe docs link', url: 'https://example.com/docs' },
        { kind: 'other', label: 'Must remain plain text', url: 'javascript:alert(1)' }
      ] : [],
      highlights: index % 6 === 0 ? [{ value: '40', label: 'Generated verification projects' }] : [],
      features: index % 5 === 0 ? [{ title: 'Review', text: 'Review data in a readable project detail view.' }] : [],
      image: index === 1 ? 'images/does-not-exist.png' : index === 2 ? 'https://images.example.test/cross-origin.svg' : '',
      parent: index === 2 ? 'missing-parent-id' : index === 3 ? 'stress-project-04' : index === 10 ? 'stress-project-12' : index === 11 ? 'stress-project-11' : '',
      featured: index % 7 === 0,
      updated: index % 8 === 0 ? '2026-11-29' : index === 9 ? 'not-a-date' : ''
    };
    if (index === 4) project.name = 'Қазақша · Русский · العربية · 日本語 🍲';
    if (index === 5) project.name = '<b>Not bold</b> & <i>not italic</i>';
    if (index === 6) project.summary = 'A JavaScript-looking script should remain text: <script>alert(1)</script>';
    if (index === 7) project.name = repeatedWord('Long', 120);
    if (index === 8) project.description = 'مرحبا بالعالم. 你好，世界。 Мысал мәтін. Пример текста с ёлкой.';
    if (index === 9) {
      project.highlights = [{ value: 'Value without label' }, { label: 'Label without value' }];
      project.features = [{ title: 'Title without body' }, { text: 'Body without title' }];
    }
    return project;
  });

  return {
    schema: 1,
    company: {
      name: repeatedWord('Studio', 60),
      tagline: repeatedWord('Tagline', 200),
      about: `${repeatedWord('About', 1500)}\n\n${repeatedWord('CompanyDetails', 1400)}`,
      contact: { email: 'hello@example.test' },
      links: [{ kind: 'github', label: 'Repository', url: 'https://example.com/repo' }]
    },
    projects
  };
}

export function createMinimalDataset() {
  return {
    schema: 1,
    company: { name: 'Minimal Studio' },
    projects: [{ id: 'one-project', name: 'One project only', status: 'released' }]
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outputDirectory = path.join(root, 'fixtures');
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(path.join(outputDirectory, 'generated-40.json'), `${JSON.stringify(createFortyProjectDataset(), null, 2)}\n`);
  await writeFile(path.join(outputDirectory, 'minimal.json'), `${JSON.stringify(createMinimalDataset(), null, 2)}\n`);
  console.log('Wrote fixtures/generated-40.json and fixtures/minimal.json');
}
