import { Router } from 'express';
import { createPreset, deletePreset, listPresets } from '../controllers/presetController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { createPresetValidator, presetIdValidator } from '../validators/presetValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', listPresets);
router.post('/', createPresetValidator, handleValidation, createPreset);
router.delete('/:id', presetIdValidator, handleValidation, deletePreset);

export default router;
