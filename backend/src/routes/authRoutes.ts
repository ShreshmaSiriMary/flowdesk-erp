import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/role';
import { validateRequest } from '../middleware/validate';
import { loginSchema } from '../validators/schemas';

const router = Router();

router.post('/login', validateRequest(loginSchema), authController.login);
router.get('/me', authenticateToken, authController.getMe);
router.get('/users', authenticateToken, authorizeRoles('ADMIN'), authController.getUsers);
router.post('/users', authenticateToken, authorizeRoles('ADMIN'), authController.createUser);

export default router;
