import { Router } from 'express';
import * as productController from '../controllers/productController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/role';
import { validateRequest } from '../middleware/validate';
import { productSchema } from '../validators/schemas';

const router = Router();

router.use(authenticateToken);

router.get('/', authorizeRoles('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'), productController.getProducts);
router.get('/:id', authorizeRoles('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'), productController.getProductById);
router.post('/', authorizeRoles('ADMIN', 'WAREHOUSE'), validateRequest(productSchema), productController.createProduct);
router.put('/:id', authorizeRoles('ADMIN', 'WAREHOUSE'), productController.updateProduct);

export default router;
