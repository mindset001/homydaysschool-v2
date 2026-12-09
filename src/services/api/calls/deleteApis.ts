export const deleteClass = async (id: string | number) => {
  const response = await apiClient.delete(`/classes/${id}`);
  return response.data;
};
import apiClient from "../apiClient";

export const deleteData = async ({id, studentid} : {id: string | number, studentid: string | number}) => {
    const response = await apiClient.delete(`classes/${id}/students/${studentid}`);
    return response.data;
  };

export const deleteEvent = async (id: string | number) => {
    const response = await apiClient.delete(
      `/calender/${id}/`
    );
    return response.data;
  };

export const deleteTimetable = async (id: string) => {
  const response = await apiClient.delete(`/timetables/${id}`);
  return response.data;
};

export const deleteContactMessage = async (id: string) => {
  const response = await apiClient.delete(`contact/${id}`);
  return response.data;
};

export const deleteEnrollmentApplication = async (id: string) => {
  const response = await apiClient.delete(`enrollment/${id}`);
  return response.data;
};

export const deleteClassFee = async (id: string) => {
  const response = await apiClient.delete(`class-fees/${id}`);
  return response.data;
};

export const deleteStudent = async (id: string | number) => {
  const response = await apiClient.delete(`students/${id}`);
  return response.data;
};
