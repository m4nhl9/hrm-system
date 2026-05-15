import express from 'express';
import * as ctrl from '../controllers/phongbanController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Xem danh sách phòng ban — tất cả user (cần cho dropdown, filter...)
router.get('/',       verifyToken, ctrl.getAll);
router.post('/',      verifyToken, requirePermission('PHONGBAN', 'CREATE'), ctrl.create);
router.put('/:id',    verifyToken, requirePermission('PHONGBAN', 'UPDATE'), ctrl.update);
router.delete('/:id', verifyToken, requirePermission('PHONGBAN', 'DELETE'), ctrl.remove);

// Lấy nhân viên trong phòng ban (cho dropdown chọn trưởng/phó)
router.get('/:id/nhanvien', verifyToken, requirePermission('PHONGBAN', 'VIEW'), ctrl.getNhanVienByPhongBan);
// Lấy tất cả nhân viên (cho tạo PB mới)
router.get('/all-nhanvien', verifyToken, requirePermission('PHONGBAN', 'VIEW'), ctrl.getAllNhanVien);

export default router;
