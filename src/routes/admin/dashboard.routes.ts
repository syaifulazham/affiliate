import { Router } from 'express';
import { dashboardController } from '../../controllers/admin/dashboard.controller';
import { authenticateToken } from '../../middleware/auth.middleware';

const router = Router();

// All dashboard routes require authentication
router.use(authenticateToken);

// Get dashboard statistics
router.get('/stats', (req, res) => dashboardController.getDashboardStats(req, res));

// Get recent activity
router.get('/activity', (req, res) => dashboardController.getRecentActivity(req, res));

export default router;
