import { Router } from 'express';
import {
  createInterview,
  deleteInterview,
  getInterviewById,
  listInterviews,
  updateInterview
} from '../controllers/interviewController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  createInterviewValidator,
  interviewIdValidator,
  updateInterviewValidator
} from '../validators/interviewValidator.js';

const router = Router();

router.use(authenticate);

router.get('/', listInterviews);
router.post('/', createInterviewValidator, handleValidation, createInterview);
router.get('/:id', interviewIdValidator, handleValidation, getInterviewById);
router.put('/:id', updateInterviewValidator, handleValidation, updateInterview);
router.delete('/:id', interviewIdValidator, handleValidation, deleteInterview);

export default router;
