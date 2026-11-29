import { Router } from 'express';
import { getSyllabusByGroup } from '../controllers/syllabusController.js';

const router = Router();

router.get('/:examGroup', getSyllabusByGroup);

export default router;
