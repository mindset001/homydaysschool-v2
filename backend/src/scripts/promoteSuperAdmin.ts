/** Make one existing admin the super admin. Run: tsx src/scripts/promoteSuperAdmin.ts you@example.com */
import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../models/User.js';

const email = process.argv[2]?.toLowerCase().trim();
if (!email) { console.error('Usage: promoteSuperAdmin <admin-email>'); process.exit(1); }
await mongoose.connect(process.env.MONGODB_URI!);
const u = await User.findOne({ email, role: 'admin' });
if (!u) { console.error('No admin with that email'); process.exit(1); }
u.adminLevel = 'super';
u.adminTitle = 'Super Admin';
await u.save();
console.log('Super admin set:', u.email);
await mongoose.disconnect();
