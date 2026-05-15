import express from 'express';
import { login, changePassword, getProfile, updateProfile } from '../controllers/authController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', login);
router.put('/change-password', verifyToken, changePassword);
router.get('/me', verifyToken, getProfile);
router.put('/profile', verifyToken, updateProfile);

export default router;

