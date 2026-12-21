import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';
import { User } from '../models/User.js';
import { requiredPermissionFor } from '../utils/permissions.js';

/**
 * Blocks limited admins from areas they were not granted.
 * Super admins, legacy admins (no adminLevel) and non-admin roles pass untouched.
 * Permissions are read from the database on every request so changes apply immediately.
 */
export const adminPermissionGuard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return next();

    let decoded;
    try {
      decoded = verifyAccessToken(header.substring(7));
    } catch {
      return next(); // authenticate() will reject it
    }
    if (decoded.role !== 'admin') return next();

    // Reading the active session is needed by every dashboard header/sidebar.
    if (req.method === 'GET' && req.path.startsWith('/academic-sessions')) return next();

    const needed = requiredPermissionFor(req.path);
    if (!needed) return next();

    const user = await User.findById(decoded.userId).select('adminLevel permissions isActive');
    if (!user || !user.isActive) {
      res.status(403).json({ message: 'Account is deactivated' });
      return;
    }
    if (user.adminLevel !== 'limited') return next();

    if (!(user.permissions ?? []).includes(needed)) {
      res.status(403).json({ message: 'You do not have permission to access this area.' });
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
};

/** Only super admins may continue. */
export const requireSuperAdmin = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user?.userId).select('adminLevel role isActive');
    if (!user || !user.isActive || user.role !== 'admin' || user.adminLevel !== 'super') {
      res.status(403).json({ message: 'Only the super admin can do this.' });
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
};
