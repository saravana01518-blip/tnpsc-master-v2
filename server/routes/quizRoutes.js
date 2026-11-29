import { Router } from 'express';
import { getQuizHistory, submitQuiz } from '../controllers/quizController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/submit', optionalAuth, submitQuiz);
router.get('/history', protect, getQuizHistory);

export default router;
