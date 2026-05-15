import express from 'express';
import * as ctrl from '../controllers/nhanvienController.js';
import { verifyToken, requirePermission, requireDepartmentScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ===== XEM DANH SÁCH — Tất cả user (cần cho dropdown chọn người nhận thư, chấm công...) =====
router.get('/',       verifyToken, requireDepartmentScope, ctrl.getAll);
router.get('/search', verifyToken, requireDepartmentScope, ctrl.search);
router.get('/:id',    verifyToken, ctrl.getById);

// ===== QUẢN LÝ — Cần quyền NHANVIEN =====
router.post('/',      verifyToken, requirePermission('NHANVIEN', 'CREATE'), ctrl.create);
router.put('/:id',    verifyToken, requirePermission('NHANVIEN', 'UPDATE'), ctrl.update);
router.delete('/:id', verifyToken, requirePermission('NHANVIEN', 'DELETE'), ctrl.remove);

export default router;
