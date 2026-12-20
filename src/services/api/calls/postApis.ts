import { EventInterface } from "../../../hooks/useTotalPercentageValue";
import apiClient from "../apiClient";

export const changePassword = (data: { currentPassword: string; newPassword: string }) => {
  return apiClient.post(`auth/change-password`, data);
};

export const adminResetClassPasswords = (data: { className: string }) => {
  return apiClient.post(`auth/admin/reset-class-passwords`, data);
};

export const adminResetPassword = (data: { targetType: 'student' | 'staff'; targetId: string; newPassword?: string; useDefault?: boolean }) => {
  return apiClient.post(`auth/admin/reset-password`, data);
};

export const createClass = (classData: object) => {
  return apiClient.post(`/classes/`, classData);
};

export const sendContactMessage = (data: { name: string; email: string; phone?: string; message: string }) => {
  return apiClient.post(`contact`, data);
};

export const submitEnrollmentApplication = (data: {
  childFullName: string;
  dateOfBirth?: string;
  desiredLevel: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  message?: string;
}) => {
  return apiClient.post(`enrollment`, data);
};

export const addStudent = async (newData: object) => {
  const response = await apiClient.post(`/students/`, newData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const createStaff = (newData: object) => {
  return apiClient.post(`/staff/`, newData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export const createCalender = ({ event, date }: EventInterface) => {
  return apiClient.post(`/calender/`, {
    event,
    date,
  });
};

export const generateTemplate = (subjectData: object) => {
  return apiClient.post(
    `/generatetemplate`,
    subjectData
    //   , {
    //   // headers: {
    //   //   "Content-Type": "multipart/form-data",
    //   // },
    // }
  );
};

export const uploadResult = (resultFile: object) => {
  return apiClient.post(`/uploadresult`, resultFile, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export const createPayment = (paymentData: object) => {
  return apiClient.post(`/payments/`, paymentData);
};

export const updateCarriedBalance = (studentId: string, carriedBalance: number) => {
  return apiClient.patch(`students/${studentId}/carried-balance`, { carriedBalance });
};

export const createSubject = (subjectData: object) => {
  return apiClient.post(`/subjects/`, subjectData);
};

export const saveTimetable = (data: object) => {
  return apiClient.post(`/timetables/`, data);
};

export const markChatRead = () => {
  return apiClient.post(`/chat/messages/read`, {});
};

export const promoteStudents = (data: {
  studentIds: string[];
  retainedIds?: string[];
  term?: string;
  academicYear?: string;
}) => {
  return apiClient.post('students/promote', data);
};

export const assignTeacher = (classId: string | number, teacherId: string) => {
  return apiClient.put(`classes/${classId}/assign-teacher`, { teacherId });
};

export const createAttendance = (classId: string | number, attendanceData: object) => {
  return apiClient.post(`attendance/${classId}`, attendanceData);
};

export const createAssignment = (classId: string | number, data: object) => {
  return apiClient.post(`assignments/${classId}`, data);
};

export const createQuiz = (classId: string | number, data: object) => {
  return apiClient.post(`quizzes/${classId}`, data);
};
export const upsertWeeklyReview = (data: object) =>
  apiClient.post(`weekly-reviews`, data);
