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

const isPromotionPath = (p: string) =>
  p.startsWith('/students/promote') || p.startsWith('/students/promotion-preview');

const starts = (...prefixes: string[]) => (p: string) => prefixes.some((x) => p.startsWith(x));

export const PERMISSION_AREAS: PermissionArea[] = [
  { key: 'results', label: 'Results', description: 'Upload and view results, comments and report sheets', match: isResultPath },
  { key: 'students', label: 'Students', description: 'Student records and deletion', match: (p) => p.startsWith('/students') && !isResultPath(p) && !isPromotionPath(p) },
  { key: 'promotion', label: 'Student Promotion', description: 'Promote students to the next class', match: isPromotionPath },
  { key: 'staff', label: 'Staff', description: 'Staff records and assignments', match: starts('/staff') },
  { key: 'classes', label: 'Classes', description: 'Classes and class stats', match: starts('/classes', '/class_stat') },
  { key: 'subjects', label: 'Subjects', description: 'Subject management', match: starts('/subjects') },
  { key: 'attendance', label: 'Attendance', description: 'Take and view attendance', match: starts('/attendance') },
  { key: 'timetable', label: 'Timetable', description: 'Create and edit timetables', match: starts('/timetables') },
  { key: 'assignments', label: 'Assignments', description: 'Assignments and submissions', match: starts('/assignments', '/submissions') },
  { key: 'quizzes', label: 'Quizzes', description: 'Quizzes', match: starts('/quizzes') },
  { key: 'weeklyReviews', label: 'Weekly Reviews', description: 'Weekly reviews', match: starts('/weekly-reviews') },
  { key: 'calendar', label: 'Calendar', description: 'School calendar and events', match: starts('/calender') },
  { key: 'chat', label: 'Chat', description: 'Chat messages', match: starts('/chat') },
  { key: 'tuition', label: 'Tuition & Payments', description: 'Payments and debtors', match: starts('/payments', '/debtors', '/reset-term', '/migrate-term-fees') },
  { key: 'classFees', label: 'Class Fees', description: 'Set and copy class fees', match: starts('/class-fees') },
  { key: 'sessions', label: 'Academic Sessions', description: 'Create and activate terms/sessions', match: starts('/academic-sessions') },
  { key: 'enrollment', label: 'Enrollment', description: 'Enrollment applications', match: starts('/enrollment') },
  { key: 'enquiries', label: 'Enquiries', description: 'Contact messages', match: starts('/contact') },
  { key: 'passwords', label: 'Reset Passwords', description: 'Reset staff and student passwords', match: starts('/auth/admin/') },
];

export const PERMISSION_KEYS = PERMISSION_AREAS.map((a) => a.key);

export const requiredPermissionFor = (path: string): string | null =>
  PERMISSION_AREAS.find((a) => a.match(path))?.key ?? null;
