import { Router } from 'express';
import {
  bulkUpdateCandidateStatus,
  createCandidate,
  deleteCandidate,
  downloadCandidateResume,
  evaluateCandidate,
  getCandidateById,
  listCandidates,
  updateCandidate,
  updateCandidateScorecard,
  updateCandidateStatus
} from '../controllers/candidateController.js';
import { createNote, listNotesByCandidate } from '../controllers/noteController.js';
import { listCandidateActivity } from '../controllers/activityController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import {
  bulkStatusValidator,
  candidateIdValidator,
  createCandidateValidator,
  evaluateCandidateValidator,
  scorecardValidator,
  updateCandidateStatusValidator,
  updateCandidateValidator
} from '../validators/candidateValidator.js';
import { createNoteValidator } from '../validators/noteValidator.js';

const router = Router();

router.use(authenticate);

router.get('/', listCandidates);
router.post('/', createCandidateValidator, handleValidation, createCandidate);
router.patch('/bulk-status', bulkStatusValidator, handleValidation, bulkUpdateCandidateStatus);

router.get('/:id', candidateIdValidator, handleValidation, getCandidateById);
router.put('/:id', updateCandidateValidator, handleValidation, updateCandidate);
router.patch('/:id/status', updateCandidateStatusValidator, handleValidation, updateCandidateStatus);
router.patch('/:id/evaluate', evaluateCandidateValidator, handleValidation, evaluateCandidate);
router.patch('/:id/scorecard', scorecardValidator, handleValidation, updateCandidateScorecard);
router.delete('/:id', candidateIdValidator, handleValidation, deleteCandidate);

router.get('/:id/resume', candidateIdValidator, handleValidation, downloadCandidateResume);
router.get('/:id/notes', candidateIdValidator, handleValidation, listNotesByCandidate);
router.post('/:id/notes', createNoteValidator, handleValidation, createNote);
router.get('/:id/activity', candidateIdValidator, handleValidation, listCandidateActivity);

export default router;
