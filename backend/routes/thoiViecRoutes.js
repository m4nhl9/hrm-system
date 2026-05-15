import express from 'express';
import * as ctrl from '../controllers/thoiViecController.js';
import { verifyToken, requirePermission, requireManagerOrAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',              verifyToken, requirePermission('THOIVIEC', 'VIEW'), ctrl.getAll);
router.get('/nhanvien/:manv', verifyToken, requirePermission('THOIVIEC', 'VIEW'), ctrl.getByNhanVien);
router.post('/',             verifyToken, requirePermission('THOIVIEC', 'CREATE'), ctrl.create);

// Workflow
router.put('/:soqd/submit',   verifyToken, requirePermission('THOIVIEC', 'CREATE'), ctrl.submitForApproval);
router.put('/:soqd/approve',  verifyToken, requireManagerOrAdmin, ctrl.approve);
router.put('/:soqd/confirm',  verifyToken, ctrl.confirm);
router.put('/:soqd/reject',   verifyToken, requireManagerOrAdmin, ctrl.reject);

router.delete('/:soqd',       verifyToken, requirePermission('THOIVIEC', 'DELETE'), ctrl.remove);

export default router;
