// import apiClient from "./apiClient";

import apiClient from "../apiClient";

export const getBaseClass = () => {
  // Returns classes - baseclass endpoint doesn't exist, use classes instead
  return apiClient.get(`classes/`);
};

export const getClass = () => {
  return apiClient.get(`classes/`);
};

export const getMyClasses = () => {
  return apiClient.get(`classes/mine`);
};

export const getContactMessages = () => {
  return apiClient.get(`contact`);
};

export const getAllAcademicSessions = () => {
  return apiClient.get(`academic-sessions`);
};

export const getClassFees = (academicYear?: string, term?: string) => {
  return apiClient.get(`class-fees`, { params: { academicYear, term } });
};

export const getEnrollmentApplications = () => {
  return apiClient.get(`enrollment`);
};

export const getSubjects = () => {
  return apiClient.get(`subjects/`);
};

export const getClassStudentsId = (id: number | string) => {
  return apiClient.get(`classes/${id}/student/`);
};

// Not yet used
// export const getStudentId = (id : number | string) => {
//   return apiClient.get(`classes/${id}/student/3`);
// };

export const getClassStatId = (id: string | null) => {
  // If id is null or empty string, this should generally be prevented
  // by the caller (query `enabled` flag), but ensure we don't construct
  // a URL like /class_stat/null
  const safeId = id || '';
  return apiClient.get(`class_stat/${safeId}`);
};
// import apiClient from "./apiClient";

export const getClassStat = () => {
  return apiClient.get(`class_stat`);
};

export const getHomeAnalytic = (params?: { term?: string; academicYear?: string }) => {
  const qs = params?.term && params?.academicYear
    ? `?term=${encodeURIComponent(params.term)}&academicYear=${encodeURIComponent(params.academicYear)}`
    : '';
  return apiClient.get(`homeanalytic${qs}`);
};

export const getDebtors = () => {
  return apiClient.get('debtors');
};

export const getStudentTermSummary = (studentId: string) => {
  return apiClient.get(`payments/student/${studentId}/term-summary`);
};

export const getStudents = () => {
  return apiClient.get(`guardians/ward`);
};

export const getAllStudents = () => {
  return apiClient.get(`students/`);
};

export const getStudentDirectory = () => {
  return apiClient.get(`students/directory`);
};

export const getStudentsId = (id: number | string) => {
  return apiClient.get(`students/${id}`);
};

export const getGuardianWardId = (id: string) => {
  return apiClient.get(`guardians/ward/${id}`);
};

export const getGuardianWard = () => {
  return apiClient.get(`guardians/wards`);
};

export const getGuardianProfile = () => {
  return apiClient.get(`guardians/profile/me`);
};


export const getClassStudentResult = ( id : number | string) => {
  return apiClient.get(`students/${id}/results`);
};

////////////////////////////
//STAFFS SECTION
////////////////////////////
export const getStaffs = () => {
  return apiClient.get(`staff/`);
};

export const getStaff = () => {
  // fetch the profile of currently authenticated staff user
  return apiClient.get(`staff/me`);
};

export const getStaffByClass = (className: string) => {
  return apiClient.get(`staff/by-class/${encodeURIComponent(className)}`);
};

export const getCalender = () => {
  return apiClient.get(`calender/`);
};

export const getAllTimetables = (params?: { term?: string; academicYear?: string }) => {
  const query = new URLSearchParams();
  if (params?.term) query.set('term', params.term);
  if (params?.academicYear) query.set('academicYear', params.academicYear);
  const qs = query.toString();
  return apiClient.get(`timetables/${qs ? `?${qs}` : ''}`);
};

export const getTimetableByClass = (classId: string, params?: { term?: string; academicYear?: string }) => {
  const query = new URLSearchParams();
  if (params?.term) query.set('term', params.term);
  if (params?.academicYear) query.set('academicYear', params.academicYear);
  const qs = query.toString();
  return apiClient.get(`timetables/class/${classId}${qs ? `?${qs}` : ''}`);
};

export const getAllPayments = () => {
  return apiClient.get(`payments/`);
};

export const getPaymentsByStudent = (studentId: string | number) => {
  return apiClient.get(`payments/student/${studentId}`);
};

export const getPaymentsByClass = (classId: string | number) => {
  return apiClient.get(`payments/class/${classId}`);
};

// CHAT APIs
export const getChatMessages = () => {
  return apiClient.get(`chat/messages`);
};

export const postChatMessage = (text: string) => {
  return apiClient.post(`chat/message`, { text });
};

export const getUnreadChatCount = async (): Promise<number> => {
  const res = await apiClient.get(`chat/messages/unread-count`);
  return res.data?.count ?? 0;
};;

export const getPromotionPreview = () => {
  return apiClient.get('students/promotion-preview');
};

export const getAttendance = (classId: string | number, date?: string) => {
  const qs = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiClient.get(`attendance/${classId}${qs}`);
};

export const getAssignmentsByClass = (classId: string | number) => {
  return apiClient.get(`assignments/${classId}`);
};

export const getQuizzesByClass = (classId: string | number) => {
  return apiClient.get(`quizzes/${classId}`);
};

export const getAssignmentMarks = (assignmentId: string | number) => {
  return apiClient.get(`assignments/marks/${assignmentId}`);
};

export const getQuizMarks = (quizId: string | number) => {
  return apiClient.get(`quizzes/marks/${quizId}`);
};

export const getWeeklyReviewsByClass = (classId: string) =>
  apiClient.get(`weekly-reviews/class/${classId}`);

export const getWeeklyReviewsForWard = (studentId: string) =>
  apiClient.get(`weekly-reviews/ward/${studentId}`);
