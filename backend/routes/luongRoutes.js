import express from 'express';
import * as ctrl from '../controllers/luongController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ===== XEM KỲ CÔNG — Tất cả user đăng nhập đều xem được (để trang LuongCuaToi hoạt động) =====
router.get('/kycong',      verifyToken, ctrl.getAllKyCong);
router.get('/:idkycong',   verifyToken, ctrl.getBangLuong);

// ===== QUẢN LÝ — Chỉ Admin =====
router.post('/kycong',         verifyToken, requirePermission('LUONG', 'CREATE'), ctrl.createKyCong);
router.post('/tinhluong',      verifyToken, requirePermission('LUONG', 'CREATE'), ctrl.tinhLuong);
router.post('/tinhluong-all',  verifyToken, requirePermission('LUONG', 'CREATE'), ctrl.tinhLuongTatCa);

// ===== NV ký xác nhận phiếu lương =====
router.patch('/:id/sign',     verifyToken, ctrl.signPayslip);

export default router;
