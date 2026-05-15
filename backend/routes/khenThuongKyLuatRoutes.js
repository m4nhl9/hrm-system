import express from 'express';
import * as ctrl from '../controllers/khenThuongKyLuatController.js';
import { verifyToken, requirePermission, requireManagerOrAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',              verifyToken, requirePermission('KHENTHUONG', 'VIEW'), ctrl.getAll);
router.get('/my',            verifyToken, ctrl.getMy);  // NV tự xem thưởng/phạt
router.get('/nhanvien/:manv', verifyToken, requirePermission('KHENTHUONG', 'VIEW'), ctrl.getByNhanVien);
router.post('/',             verifyToken, requirePermission('KHENTHUONG', 'CREATE'), ctrl.create);
router.put('/:id',           verifyToken, requirePermission('KHENTHUONG', 'UPDATE'), ctrl.update);

// Workflow
router.put('/:id/submit',   verifyToken, requirePermission('KHENTHUONG', 'CREATE'), ctrl.submitForApproval);
router.put('/:id/approve',  verifyToken, requireManagerOrAdmin, ctrl.approve);
router.put('/:id/reject',   verifyToken, requireManagerOrAdmin, ctrl.reject);

router.delete('/:id',        verifyToken, requirePermission('KHENTHUONG', 'DELETE'), ctrl.remove);

export default router;
