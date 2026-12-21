/**
 * Permission areas a limited admin can be granted.
 * `match` decides which API paths (relative to /api) belong to the area.
 */
export interface PermissionArea {
  key: string;
  label: string;
  description: string;
  match: (path: string) => boolean;
}

const isResultPath = (p: string) =>
  /^\/students\/[^/]+\/(results|term-report|academic-record-comment)/.test(p) ||
  p.startsWith('/uploadresult') ||
  p.startsWith('/generatetemplate') ||
  p.startsWith('/templates');

export const PERMISSION_AREAS: PermissionArea[] = [
  {
    key: 'results',
    label: 'Results',
    description: 'Upload and view results, comments and report sheets',
    match: isResultPath,
  },
  {
    key: 'students',
    label: 'Students',
    description: 'Student records, promotion, deletion',
    match: (p) => p.startsWith('/students') && !isResultPath(p),
  },
  {
    key: 'staff',
    label: 'Staff',
    description: 'Staff records and assignments',
    match: (p) => p.startsWith('/staff'),
  },
  {
    key: 'classes',
    label: 'Classes & Subjects',
    description: 'Classes, class stats and subjects',
    match: (p) => p.startsWith('/classes') || p.startsWith('/class_stat') || p.startsWith('/subjects'),
  },
  {
    key: 'fees',
    label: 'Fees & Payments',
    description: 'Tuition, class fees, payments and debtors',
    match: (p) =>
      p.startsWith('/payments') ||
      p.startsWith('/class-fees') ||
      p.startsWith('/debtors') ||
      p.startsWith('/reset-term') ||
      p.startsWith('/migrate-term-fees'),
  },
  {
    key: 'sessions',
    label: 'Academic Sessions',
    description: 'Create and activate terms/sessions',
    match: (p) => p.startsWith('/academic-sessions'),
  },
  {
    key: 'enrollment',
    label: 'Enrollment & Enquiries',
    description: 'Enrollment applications and contact messages',
    match: (p) => p.startsWith('/enrollment') || p.startsWith('/contact'),
  },
  {
    key: 'passwords',
    label: 'Reset Passwords',
    description: 'Reset staff and student passwords',
    match: (p) => p.startsWith('/auth/admin/'),
  },
];

export const PERMISSION_KEYS = PERMISSION_AREAS.map((a) => a.key);

export const requiredPermissionFor = (path: string): string | null =>
  PERMISSION_AREAS.find((a) => a.match(path))?.key ?? null;
