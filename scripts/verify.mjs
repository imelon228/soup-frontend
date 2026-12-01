import { spawn } from 'node:child_process';
import { cp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createFortyProjectDataset, createMinimalDataset } from './generate-40.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const sitePath = path.join(dist, 'site.json');
const port = Number(process.env.VERIFY_PORT ?? 4178);
const origin = `http://127.0.0.1:${port}`;
const widths = [320, 360, 768, 1440];
const server = spawn(process.execPath, [path.join(root, 'scripts', 'serve.mjs'), dist, String(port)], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe']
});

let serverOutput = '';
server.stdout.on('data', (chunk) => { serverOutput += chunk.toString(); });
server.stderr.on('data', (chunk) => { serverOutput += chunk.toString(); });

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`${origin}/`);
      if (response.ok) return;
    } catch {
      await delay(150);
    }
  }
  throw new Error(`Static server did not start. ${serverOutput}`);
}

function rawProjectSummary(project) {
  return typeof project.summary === 'string' ? project.summary.trim() : '';
}

async function verifyDataset(browser, name, payload) {
  await writeFile(sitePath, `${JSON.stringify(payload, null, 2)}\n`);
  const expectedProjects = Array.isArray(payload.projects) ? payload.projects : [];
  const validProjects = expectedProjects.filter((project) =>
    project && typeof project.id === 'string' && typeof project.name === 'string' && typeof project.status === 'string'
  );
  const companyName = typeof payload.company?.name === 'string' ? payload.company.name : '';
  const seenErrors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', (error) => seenErrors.push(`JS error: ${error.message}`));
  page.on('requestfailed', (request) => seenErrors.push(`Failed request: ${request.url()} (${request.failure()?.errorText ?? 'unknown'})`));
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) seenErrors.push(`Off-origin request: ${request.url()}`);
  });
  page.on('response', (response) => {
    const pathname = new URL(response.url()).pathname;
    if (response.status() >= 400 && (pathname.endsWith('.js') || pathname.endsWith('.css') || pathname.endsWith('/site.json') || pathname.endsWith('/index.html'))) {
      seenErrors.push(`Failed build/data response ${response.status()}: ${response.url()}`);
    }
  });

  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 500 ? 800 : width === 768 ? 1024 : 900 });
    await page.goto(`${origin}/`, { waitUntil: 'networkidle' });
    const homeText = await page.locator('body').innerText();
    if (companyName && !homeText.includes(companyName)) seenErrors.push(`${name} @ ${width}: homepage missing company name`);
    for (const project of validProjects) {
      if (!homeText.includes(project.name)) seenErrors.push(`${name} @ ${width}: homepage missing project name: ${project.id}`);
    }
    const homeScroll = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      viewport: window.innerWidth
    }));
    if (homeScroll.document > homeScroll.viewport + 1 || homeScroll.body > homeScroll.viewport + 1) {
      seenErrors.push(`${name} @ ${width}: homepage horizontal scroll ${JSON.stringify(homeScroll)}`);
    }
    const heroBottom = await page.locator('.hero').evaluate((hero) => hero.getBoundingClientRect().bottom);
    if (heroBottom > page.viewportSize().height + 1) seenErrors.push(`${name} @ ${width}: first-screen hero does not fit (${heroBottom}px)`);
    if (/\b(?:null|undefined)\b/i.test(homeText)) seenErrors.push(`${name} @ ${width}: homepage printed null/undefined`);

    for (const project of validProjects) {
      const route = `${origin}/#/projects/${encodeURIComponent(project.id)}`;
      await page.goto(route, { waitUntil: 'networkidle' });
      const detailText = await page.locator('body').innerText();
      if (!detailText.includes(project.name)) seenErrors.push(`${name} @ ${width}: detail page missing name: ${project.id}`);
      if (await page.locator('a[href^="javascript:"]').count()) seenErrors.push(`${name} @ ${width}: unsafe javascript link was rendered as an anchor`);
      const summary = rawProjectSummary(project);
      if (summary && !detailText.includes(summary)) seenErrors.push(`${name} @ ${width}: detail page missing summary: ${project.id}`);
      if (/\b(?:null|undefined)\b/i.test(detailText)) seenErrors.push(`${name} @ ${width}: detail page printed null/undefined (${project.id})`);
      const detailScroll = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        viewport: window.innerWidth
      }));
      if (detailScroll.document > detailScroll.viewport + 1 || detailScroll.body > detailScroll.viewport + 1) {
        seenErrors.push(`${name} @ ${width}: detail horizontal scroll (${project.id}) ${JSON.stringify(detailScroll)}`);
      }
      const overlappingControls = await page.evaluate(() => {
        const controls = [...document.querySelectorAll('a, button, select, input')]
          .filter((element) => {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 2 && rect.height > 2;
          });
        const overlaps = [];
        for (let left = 0; left < controls.length; left += 1) {
          for (let right = left + 1; right < controls.length; right += 1) {
            const first = controls[left];
            const second = controls[right];
            if (!first || !second || first.contains(second) || second.contains(first)) continue;
            const a = first.getBoundingClientRect();
            const b = second.getBoundingClientRect();
            const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (width > 3 && height > 3) overlaps.push(`${first.tagName}.${first.className} ↔ ${second.tagName}.${second.className}`);
          }
        }
        return overlaps;
      });
      if (overlappingControls.length > 0) seenErrors.push(`${name} @ ${width}: overlapping controls on ${project.id}: ${overlappingControls.slice(0, 3).join('; ')}`);
    }
  }

  if (validProjects.length > 0) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${origin}/`, { waitUntil: 'networkidle' });
    const search = page.locator('input[name="project-search"]');
    await search.fill(validProjects[0]?.id ?? '');
    const filteredCount = await page.locator('.project-card').count();
    if (filteredCount !== 1) seenErrors.push(`${name}: search filter expected one matching project, got ${filteredCount}`);
    await page.getByRole('button', { name: 'Clear filters' }).click();
    const clearedCount = await page.locator('.project-card').count();
    if (clearedCount !== validProjects.length) seenErrors.push(`${name}: clear filters expected ${validProjects.length} projects, got ${clearedCount}`);
  }

  await page.close();
  if (seenErrors.length > 0) throw new Error(`${name} failed:\n${seenErrors.slice(0, 30).join('\n')}${seenErrors.length > 30 ? `\n…and ${seenErrors.length - 30} more` : ''}`);
  console.log(`✓ ${name}: ${validProjects.length} projects across ${widths.join(', ')}px`);
}

let originalSite;
let browser;
try {
  originalSite = await readFile(sitePath, 'utf8');
  await waitForServer();
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
    args: ['--no-sandbox']
  });
  const publicData = JSON.parse(originalSite);
  const stressData = JSON.parse(await readFile(path.join(root, 'fixtures', 'site.stress.json'), 'utf8'));
  await verifyDataset(browser, 'public', publicData);
  await verifyDataset(browser, 'stress', stressData);
  await verifyDataset(browser, 'generated-40', createFortyProjectDataset());
  await verifyDataset(browser, 'minimal', createMinimalDataset());
  console.log('All browser verification checks passed.');
} finally {
  if (browser) await browser.close();
  if (originalSite !== undefined) await writeFile(sitePath, originalSite);
  server.kill('SIGTERM');
}
