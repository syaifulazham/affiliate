import { Router } from 'express';
import { principalController } from '../controllers/admin/principal.controller';
import { productController } from '../controllers/admin/product.controller';
import { commissionRateController } from '../controllers/admin/commissionRate.controller';
import { dashboardController } from '../controllers/admin/dashboard.controller';
import { requireAdmin } from '../middleware/admin.middleware';

const router = Router();

// All admin routes require admin authentication
router.use(requireAdmin);

// Dashboard routes
router.get('/dashboard/stats', dashboardController.getDashboardStats.bind(dashboardController));
router.get('/dashboard/activity', dashboardController.getRecentActivity.bind(dashboardController));

// Principal routes
router.get('/principals', principalController.getPrincipals.bind(principalController));
router.get('/principals/:id', principalController.getPrincipalById.bind(principalController));
router.post('/principals', principalController.createPrincipal.bind(principalController));
router.put('/principals/:id', principalController.updatePrincipal.bind(principalController));
router.delete('/principals/:id', principalController.deletePrincipal.bind(principalController));

// Product routes
router.get('/products', productController.getProducts.bind(productController));
router.get('/products/:id', productController.getProductById.bind(productController));
router.post('/products', productController.createProduct.bind(productController));
router.put('/products/:id', productController.updateProduct.bind(productController));
router.delete('/products/:id', productController.deleteProduct.bind(productController));

// Commission Rate routes
router.get('/products/:productId/commission-rates', commissionRateController.getCommissionRates.bind(commissionRateController));
router.put('/products/:productId/commission-rates', commissionRateController.upsertCommissionRates.bind(commissionRateController));
router.delete('/products/:productId/commission-rates', commissionRateController.deleteAllCommissionRates.bind(commissionRateController));
router.delete('/commission-rates/:id', commissionRateController.deleteCommissionRate.bind(commissionRateController));

export default router;
