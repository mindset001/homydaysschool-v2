import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { hashPassword } from '../utils/password.js';
import { PERMISSION_AREAS, PERMISSION_KEYS } from '../utils/permissions.js';

const cleanPermissions = (input: unknown): string[] =>
  Array.isArray(input) ? Array.from(new Set(input.filter((k) => PERMISSION_KEYS.includes(k)))) : [];

const present = (u: any) => ({
  id: u._id,
  email: u.email,
  firstName: u.firstName,
  lastName: u.lastName,
  phoneNumber: u.phoneNumber,
  isActive: u.isActive,
  adminLevel: u.adminLevel ?? 'legacy',
  adminTitle: u.adminTitle ?? '',
  permissions: u.adminLevel === 'limited' ? u.permissions ?? [] : PERMISSION_KEYS,
  createdAt: u.createdAt,
});

export const listPermissionAreas = (_req: AuthRequest, res: Response) => {
  res.json({ areas: PERMISSION_AREAS.map(({ key, label, description }) => ({ key, label, description })) });
};

export const listAdmins = async (_req: AuthRequest, res: Response) => {
  const admins = await User.find({ role: 'admin' }).sort({ createdAt: 1 }).lean();
  res.json({ admins: admins.map(present) });
};

export const createAdmin = async (req: AuthRequest, res: Response) => {
  const { email, password, firstName, lastName, phoneNumber, adminTitle, permissions } = req.body;
  if (!email || !password || !firstName || !lastName) {
    res.status(400).json({ message: 'First name, last name, email and password are required' });
    return;
  }
  if (String(password).length < 8) {
    res.status(400).json({ message: 'Password must be at least 8 characters' });
    return;
  }
  const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (exists) {
    res.status(409).json({ message: 'An account with this email already exists' });
    return;
  }
  const user = await User.create({
    email,
    password: await hashPassword(password),
    role: 'admin',
    firstName,
    lastName,
    phoneNumber,
    adminLevel: 'limited',
    adminTitle: adminTitle || 'Admin',
    permissions: cleanPermissions(permissions),
  });
  res.status(201).json({ message: 'Admin account created', admin: present(user) });
};

export const updateAdmin = async (req: AuthRequest, res: Response) => {
  const user = await User.findOne({ _id: req.params.id, role: 'admin' });
  if (!user) {
    res.status(404).json({ message: 'Admin not found' });
    return;
  }
  if (user.adminLevel === 'super') {
    res.status(400).json({ message: 'The super admin cannot be modified here' });
    return;
  }
  const { adminTitle, permissions, isActive, firstName, lastName, phoneNumber } = req.body;
  if (adminTitle !== undefined) user.adminTitle = adminTitle;
  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
  if (typeof isActive === 'boolean') {
    user.isActive = isActive;
    if (!isActive) user.refreshToken = undefined;
  }
  if (permissions !== undefined) {
    // Editing permissions turns a legacy (full-access) admin into a limited one.
    user.adminLevel = 'limited';
    user.permissions = cleanPermissions(permissions);
  }
  await user.save();
  res.json({ message: 'Admin updated', admin: present(user) });
};

export const resetAdminPassword = async (req: AuthRequest, res: Response) => {
  const { newPassword } = req.body;
  if (!newPassword || String(newPassword).length < 8) {
    res.status(400).json({ message: 'Password must be at least 8 characters' });
    return;
  }
  const user = await User.findOne({ _id: req.params.id, role: 'admin' });
  if (!user || user.adminLevel === 'super') {
    res.status(404).json({ message: 'Admin not found' });
    return;
  }
  user.password = await hashPassword(newPassword);
  user.refreshToken = undefined;
  await user.save();
  res.json({ message: 'Password reset' });
};
