import { Router } from 'express';
import { deleteNote, updateNote } from '../controllers/noteController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { noteIdValidator, updateNoteValidator } from '../validators/noteValidator.js';

const router = Router();

router.use(authenticate);

router.put('/:id', updateNoteValidator, handleValidation, updateNote);
router.delete('/:id', noteIdValidator, handleValidation, deleteNote);

export default router;
