import express from 'express';
import * as ctrl from '../controllers/dashboardController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Dashboard — tất cả user đã đăng nhập đều xem được (dữ liệu lọc theo role ở controller)
router.get('/stats',          verifyToken, ctrl.getStats);
router.get('/nv-phongban',    verifyToken, ctrl.getNVByPhongBan);
router.get('/chamcong-7ngay', verifyToken, ctrl.getChamCong7Ngay);
router.get('/nhanvien-moi',   verifyToken, ctrl.getNhanVienMoi);

export default router;
