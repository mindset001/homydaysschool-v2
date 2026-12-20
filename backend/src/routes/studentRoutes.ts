import { Router } from 'express';
import {
  getAllStudents,
  getStudentDirectory,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  uploadStudentDocument,
  updateCarriedBalance,
} from '../controllers/studentController.js';
import { getPromotionPreview, promoteStudents } from '../controllers/promotionController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../config/multer.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Promotion routes — must be before /:id to avoid param collision
router.get('/promotion-preview', authorize('admin'), getPromotionPreview);
router.post('/promote', authorize('admin'), promoteStudents);

// Carried balance (previous-term outstanding) — must be before /:id
router.patch('/:id/carried-balance', authorize('admin'), updateCarriedBalance);

router.get('/directory', authorize('admin'), getStudentDirectory);
router.get('/', authorize('admin', 'staff'), getAllStudents);
router.get('/:id', authorize('admin', 'staff', 'student', 'guardian'), getStudentById);
router.post('/', authorize('admin'), upload.single('image'), createStudent);
router.put('/:id', authorize('admin', 'staff', 'guardian'), upload.single('image'), updateStudent);
router.patch('/:id', authorize('admin', 'staff', 'guardian'), upload.single('image'), updateStudent);
router.delete('/:id', authorize('admin'), deleteStudent);
router.post('/:id/documents', authorize('admin', 'staff'), upload.single('document'), uploadStudentDocument);

export default router;
