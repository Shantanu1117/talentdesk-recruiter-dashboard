import { Router } from 'express';
import { getAnalytics, getOverview } from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/overview', getOverview);
router.get('/analytics', getAnalytics);

export default router;
