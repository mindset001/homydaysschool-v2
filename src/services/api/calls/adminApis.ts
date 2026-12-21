import apiClient from "../apiClient";

export interface PermissionArea { key: string; label: string; description: string }
export interface AdminAccount {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  isActive: boolean;
  isConvertedStaff?: boolean;
  adminLevel: "super" | "limited" | "legacy";
  adminTitle: string;
  permissions: string[];
}

export const getPermissionAreas = () => apiClient.get("admins/permissions");
export const getAdmins = () => apiClient.get("admins");
export const createAdminAccount = (data: object) => apiClient.post("admins", data);
export const updateAdminAccount = (id: string, data: object) => apiClient.patch(`admins/${id}`, data);
export const resetAdminAccountPassword = (id: string, newPassword: string) =>
  apiClient.post(`admins/${id}/reset-password`, { newPassword });
export const convertStaffToAdmin = (data: { staffId: string; adminTitle: string; permissions: string[] }) =>
  apiClient.post("admins/convert-staff", data);
export const revertAdminToStaff = (id: string) => apiClient.post(`admins/${id}/revert-to-staff`);
