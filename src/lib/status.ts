export type KnownStatus = 'released' | 'beta' | 'in_development' | 'archived';

export interface StatusPresentation {
  key: string;
  label: string;
  groupLabel: string;
  icon: string;
}

const statusMap: Record<KnownStatus, StatusPresentation> = {
  released: { key: 'released', label: 'Available now', groupLabel: 'Available now', icon: '✓' },
  beta: { key: 'beta', label: 'Beta: you can try it', groupLabel: 'In beta', icon: '◐' },
  in_development: { key: 'in_development', label: 'In development: not ready yet', groupLabel: 'In development', icon: '◌' },
  archived: { key: 'archived', label: 'Archived: no longer developed', groupLabel: 'Archived', icon: '—' }
};

export function statusPresentation(status: string): StatusPresentation {
  if (Object.hasOwn(statusMap, status)) return statusMap[status as KnownStatus];
  return { key: 'other', label: status || 'Status not stated', groupLabel: 'Other', icon: '◇' };
}

export const statusGroups: Array<{ key: string; title: string; hint: string }> = [
  { key: 'released', title: 'Available now', hint: 'Ready to use today.' },
  { key: 'beta', title: 'In beta', hint: 'Usable now, while still changing.' },
  { key: 'in_development', title: 'In development', hint: 'Not ready for general use yet.' },
  { key: 'archived', title: 'Archived', hint: 'No longer actively developed.' },
  { key: 'other', title: 'Other statuses', hint: 'The status is shown as provided.' }
];
