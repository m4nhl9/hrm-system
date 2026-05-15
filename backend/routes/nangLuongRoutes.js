import express from 'express';
import * as ctrl from '../controllers/nangLuongController.js';
import { verifyToken, requirePermission, requireManagerOrAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',              verifyToken, requirePermission('NANGLUONG', 'VIEW'), ctrl.getAll);
router.get('/nhanvien/:manv', verifyToken, requirePermission('NANGLUONG', 'VIEW'), ctrl.getByNhanVien);
router.post('/',             verifyToken, requirePermission('NANGLUONG', 'CREATE'), ctrl.create);

// Workflow
router.put('/:soqd/submit',   verifyToken, requirePermission('NANGLUONG', 'CREATE'), ctrl.submitForApproval);
router.put('/:soqd/approve',  verifyToken, requireManagerOrAdmin, ctrl.approve);
router.put('/:soqd/reject',   verifyToken, requireManagerOrAdmin, ctrl.reject);

router.delete('/:soqd',       verifyToken, requirePermission('NANGLUONG', 'DELETE'), ctrl.remove);

export default router;
