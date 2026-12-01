export type LinkKind =
  | 'site'
  | 'docs'
  | 'github'
  | 'download'
  | 'paper'
  | 'video'
  | 'community'
  | 'social'
  | 'other'
  | string;

export interface SiteLink {
  kind?: string;
  label: string;
  url: string;
}

export interface Highlight {
  value?: string;
  label?: string;
}

export interface Feature {
  title?: string;
  text?: string;
}

export interface Project {
  id: string;
  name: string;
  status: string;
  tagline?: string;
  summary?: string;
  description?: string;
  audience?: string;
  statusNote?: string;
  category?: string;
  tags: string[];
  license?: string;
  install?: string;
  links: SiteLink[];
  highlights: Highlight[];
  features: Feature[];
  image?: string;
  parent?: string;
  featured?: boolean;
  updated?: string;
}

export interface Company {
  name: string;
  tagline?: string;
  about?: string;
  email?: string;
  links: SiteLink[];
}

export interface SiteData {
  company: Company;
  projects: Project[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function textValue(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return undefined;
}

function optionalText(record: Record<string, unknown>, key: string): string | undefined {
  return textValue(record[key]);
}

function normalizeLinks(value: unknown): SiteLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): SiteLink[] => {
    if (!isRecord(item)) return [];
    const url = optionalText(item, 'url');
    const label = optionalText(item, 'label') ?? url;
    const kind = optionalText(item, 'kind');
    if (!url || !label) return [];
    return [{ label, url, ...(kind ? { kind } : {}) }];
  });
}

function normalizeHighlights(value: unknown): Highlight[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): Highlight[] => {
    if (!isRecord(item)) return [];
    const label = optionalText(item, 'label');
    const highlightValue = textValue(item.value);
    if (!label && !highlightValue) return [];
    return [{ ...(highlightValue ? { value: highlightValue } : {}), ...(label ? { label } : {}) }];
  });
}

function normalizeFeatures(value: unknown): Feature[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): Feature[] => {
    if (!isRecord(item)) return [];
    const title = optionalText(item, 'title');
    const text = optionalText(item, 'text');
    if (!title && !text) return [];
    return [{ ...(title ? { title } : {}), ...(text ? { text } : {}) }];
  });
}

function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const unique = new Set<string>();
  for (const item of value) {
    const tag = textValue(item);
    if (tag) unique.add(tag);
  }
  return [...unique];
}

function normalizeProject(value: unknown): Project | undefined {
  if (!isRecord(value)) return undefined;
  const id = optionalText(value, 'id');
  if (!id) return undefined;
  // The brief guarantees name and status, but a project must never vanish from the page over a bad
  // value: fall back to the id for the name and to an empty ("not stated") status.
  const name = optionalText(value, 'name') ?? id;
  // Unknown status labels are valid, but the status field itself must be a string.
  const status = (typeof value.status === 'string' ? textValue(value.status) : undefined) ?? '';

  const featured = typeof value.featured === 'boolean' ? value.featured : undefined;
  const parent = optionalText(value, 'parent');
  const image = optionalText(value, 'image');
  const tagline = optionalText(value, 'tagline');
  const summary = optionalText(value, 'summary');
  const description = optionalText(value, 'description');
  const audience = optionalText(value, 'audience');
  const statusNote = optionalText(value, 'status_note');
  const category = optionalText(value, 'category');
  const license = optionalText(value, 'license');
  const install = optionalText(value, 'install');
  const updated = optionalText(value, 'updated');

  return {
    id,
    name,
    status,
    tags: normalizeTags(value.tags),
    links: normalizeLinks(value.links),
    highlights: normalizeHighlights(value.highlights),
    features: normalizeFeatures(value.features),
    ...(tagline ? { tagline } : {}),
    ...(summary ? { summary } : {}),
    ...(description ? { description } : {}),
    ...(audience ? { audience } : {}),
    ...(statusNote ? { statusNote } : {}),
    ...(category ? { category } : {}),
    ...(license ? { license } : {}),
    ...(install ? { install } : {}),
    ...(image ? { image } : {}),
    ...(parent ? { parent } : {}),
    ...(featured !== undefined ? { featured } : {}),
    ...(updated ? { updated } : {})
  };
}

export function normalizeSite(value: unknown): SiteData {
  if (!isRecord(value)) throw new Error('The site data file must contain a JSON object.');
  const rawCompany = isRecord(value.company) ? value.company : undefined;
  const companyName = rawCompany ? optionalText(rawCompany, 'name') : undefined;
  if (!companyName) throw new Error('The site data is missing the company name.');
  if (!Array.isArray(value.projects)) throw new Error('The site data must include a projects array.');

  const rawContact = rawCompany && isRecord(rawCompany.contact) ? rawCompany.contact : undefined;
  const tagline = rawCompany ? optionalText(rawCompany, 'tagline') : undefined;
  const about = rawCompany ? optionalText(rawCompany, 'about') : undefined;
  const email = rawContact ? optionalText(rawContact, 'email') : undefined;
  const seenIds = new Set<string>();
  const projects: Project[] = [];
  for (const item of value.projects) {
    const project = normalizeProject(item);
    if (!project || seenIds.has(project.id)) continue;
    seenIds.add(project.id);
    projects.push(project);
  }

  return {
    company: {
      name: companyName,
      links: normalizeLinks(rawCompany?.links),
      ...(tagline ? { tagline } : {}),
      ...(about ? { about } : {}),
      ...(email ? { email } : {})
    },
    projects
  };
}
