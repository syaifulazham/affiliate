import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// User profile routes
router.get('/profile', userController.getProfile.bind(userController));
router.put('/complete-profile', userController.completeProfile.bind(userController));
router.get('/dashboard-stats', userController.getDashboardStats.bind(userController));

// Products routes for affiliate members
router.get('/products', userController.getProducts.bind(userController));
router.get('/principals', userController.getPrincipals.bind(userController));

export default router;
