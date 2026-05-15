import express from 'express';
import * as ctrl from '../controllers/mailboxController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ===== HÒM THƯ — Tất cả user đăng nhập đều sử dụng được =====
router.get('/inbox',      verifyToken, ctrl.getInbox);
router.get('/sent',       verifyToken, ctrl.getSent);
router.get('/receivers',  verifyToken, ctrl.getReceivers);
router.get('/unread',     verifyToken, ctrl.getUnreadCount);
router.post('/send',      verifyToken, ctrl.send);
router.put('/read/:id',   verifyToken, ctrl.markAsRead);
router.put('/read-all',   verifyToken, ctrl.markAllAsRead);

export default router;
