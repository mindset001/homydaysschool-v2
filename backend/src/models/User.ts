import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  role: 'admin' | 'staff' | 'student' | 'guardian';
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  profileImage?: string;
  isActive: boolean;
  refreshToken?: string;
  // Admin levels. adminLevel undefined = legacy admin (full access, cannot manage admins).
  adminLevel?: 'super' | 'limited';
  adminTitle?: string;
  permissions?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['admin', 'staff', 'student', 'guardian'],
      required: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    profileImage: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    refreshToken: {
      type: String,
    },
    adminLevel: { type: String, enum: ['super', 'limited'] },
    adminTitle: { type: String, trim: true },
    permissions: { type: [String], default: undefined },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
