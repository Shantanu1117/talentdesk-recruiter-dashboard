import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';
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
  const db = getDatabaseStatus();
  const statusCode = db.connected ? 200 : 503;

  res.status(statusCode).json({
    success: db.connected,
    status: db.connected ? 'healthy' : 'unhealthy',
    message: db.connected
      ? 'TalentDesk API is healthy'
      : `TalentDesk API degraded: database is ${db.status}`,
    database: {
      status: db.status,
      name: db.database
    },
    uptimeSeconds: Math.round(process.uptime()),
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
