export function splitParagraphs(value: string): string[] {
  return value.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
}

export function formatUtcDate(value: string): { label: string; dateTime?: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { label: value };
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return { label: value };
  return {
    label: new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' }).format(date),
    dateTime: value
  };
}

export function monogram(value: string): string {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) return `${Array.from(parts[0] ?? '')[0] ?? ''}${Array.from(parts[1] ?? '')[0] ?? ''}`.toLocaleUpperCase();
  return Array.from(value.trim()).slice(0, 2).join('').toLocaleUpperCase() || '•';
}
