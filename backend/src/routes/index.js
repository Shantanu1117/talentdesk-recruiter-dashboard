import { Router } from 'express';
import authRoutes from './authRoutes.js';
import candidateRoutes from './candidateRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import noteRoutes from './noteRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import activityRoutes from './activityRoutes.js';
import taskRoutes from './taskRoutes.js';
import presetRoutes from './presetRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'TalentDesk API is healthy',
    timestamp: new Date().toISOString()
  });
});

router.use('/auth', authRoutes);
router.use('/candidates', candidateRoutes);
router.use('/interviews', interviewRoutes);
router.use('/notes', noteRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/activity', activityRoutes);
router.use('/tasks', taskRoutes);
router.use('/filter-presets', presetRoutes);

export default router;
