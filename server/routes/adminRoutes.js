import { Router } from 'express';
import multer from 'multer';
import { bulkUploadQuestions, seedSyllabus } from '../controllers/adminController.js';
import { adminGuard, optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post(
  '/questions/bulk-csv',
  optionalAuth,
  adminGuard,
  upload.single('file'),
  bulkUploadQuestions
);
router.post('/syllabus/seed', optionalAuth, adminGuard, seedSyllabus);

export default router;
