import express from 'express';
import * as ctrl from '../controllers/faceController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ===== QUẢN LÝ (Admin) =====
router.get('/',           verifyToken, requirePermission('FACE', 'VIEW'), ctrl.getAll);
router.delete('/:manv',   verifyToken, requirePermission('FACE', 'DELETE'), ctrl.remove);

// ===== CÁ NHÂN — Tất cả user đăng nhập =====
// Xem khuôn mặt mình + Đăng ký khuôn mặt mình
router.get('/:manv',      verifyToken, ctrl.getByNhanVien);
router.post('/',          verifyToken, ctrl.upsert);

export default router;
