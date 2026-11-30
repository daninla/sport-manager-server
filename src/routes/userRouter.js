import { Router } from 'express';

import userController from '../controllers/userController.js';
import auth from '../middlewares/auth.js';

const router = new Router();

router.post('/registration', userController.registration);
router.post('/login', userController.login);
router.get('/refresh', userController.refresh);
router.get('/me', auth, userController.getAuthorizedUser);
router.post('/logout', userController.logout);

export default router;
