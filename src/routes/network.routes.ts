import { Router } from 'express';
import { networkController } from '../controllers/network.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All network routes require authentication
router.use(authenticateToken);

// Get upline (sponsor chain)
router.get('/upline', (req, res) => networkController.getUpline(req, res));

// Get downline (direct referrals and team)
router.get('/downline', (req, res) => networkController.getDownline(req, res));

// Get network tree (visual hierarchy)
router.get('/tree', (req, res) => networkController.getNetworkTree(req, res));

// Get network statistics
router.get('/stats', (req, res) => networkController.getNetworkStats(req, res));

export default router;
