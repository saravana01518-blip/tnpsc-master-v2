import { Router } from 'express';
import { getPracticeQuestions } from '../controllers/questionController.js';

const router = Router();

router.get('/practice', getPracticeQuestions);

export default router;
