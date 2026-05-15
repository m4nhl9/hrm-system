import express from 'express';
import * as ctrl from '../controllers/chamcongController.js';
import { verifyToken, requirePermission, requireSelfOrPermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ===== CHỨC NĂNG QUẢN LÝ (Admin/Manager) =====
router.get('/',          verifyToken, requirePermission('CHAMCONG', 'VIEW'), ctrl.getByMonth);
router.get('/tonghop',   verifyToken, requirePermission('CHAMCONG', 'VIEW'), ctrl.getTongHop);

// ===== CHỨC NĂNG CÁ NHÂN (Tất cả user đăng nhập) =====
// Check-in / Check-out — BẤT KỲ nhân viên nào cũng được tự chấm công
router.post('/checkin',      verifyToken, ctrl.checkIn);
router.put('/checkout/:id',  verifyToken, ctrl.checkOut);

// Xem chấm công cá nhân
router.get('/today/:manv',    verifyToken, requireSelfOrPermission('CHAMCONG', 'VIEW'), ctrl.getTodayRecord);
router.get('/nhanvien/:manv', verifyToken, requireSelfOrPermission('CHAMCONG', 'VIEW'), ctrl.getByNhanVien);

// Nhật ký chấm công
router.get('/attendance-log',       verifyToken, requirePermission('CHAMCONG', 'VIEW'), ctrl.getAttendanceLog);
router.get('/attendance-log/my',    verifyToken, ctrl.getMyAttendanceLog);
router.get('/attendance-log/today', verifyToken, ctrl.getTodayAttendanceLog);

export default router;
