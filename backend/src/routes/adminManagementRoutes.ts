import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { requireSuperAdmin } from '../middleware/adminPermissions.js';
import {
  listPermissionAreas,
  listAdmins,
  createAdmin,
  updateAdmin,
  resetAdminPassword,
  convertStaffToAdmin,
  revertAdminToStaff,
} from '../controllers/adminManagementController.js';

const router = Router();
// Express 4 does not catch rejected promises from async handlers
const wrap = (fn: any) => (req: any, res: any, next: any) => Promise.resolve(fn(req, res, next)).catch(next);
router.use(authenticate, authorize('admin'), requireSuperAdmin);

router.get('/permissions', listPermissionAreas);
router.get('/', wrap(listAdmins));
router.post('/', wrap(createAdmin));
router.post('/convert-staff', wrap(convertStaffToAdmin));
router.post('/:id/revert-to-staff', wrap(revertAdminToStaff));
router.patch('/:id', wrap(updateAdmin));
router.post('/:id/reset-password', wrap(resetAdminPassword));

export default router;
