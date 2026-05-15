import express from 'express';
import * as ctrl from '../controllers/dieuChuyenController.js';
import { verifyToken, requirePermission, requireManagerOrAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',              verifyToken, requirePermission('DIEUCHUYEN', 'VIEW'), ctrl.getAll);
router.get('/nhanvien/:manv', verifyToken, requirePermission('DIEUCHUYEN', 'VIEW'), ctrl.getByNhanVien);
router.post('/',             verifyToken, requirePermission('DIEUCHUYEN', 'CREATE'), ctrl.create);

// Workflow
router.put('/:soqd/submit',   verifyToken, requirePermission('DIEUCHUYEN', 'CREATE'), ctrl.submitForApproval);
router.put('/:soqd/approve',  verifyToken, requireManagerOrAdmin, ctrl.approve);
router.put('/:soqd/confirm',  verifyToken, ctrl.confirm);
router.put('/:soqd/reject',   verifyToken, requireManagerOrAdmin, ctrl.reject);

router.delete('/:soqd',       verifyToken, requirePermission('DIEUCHUYEN', 'DELETE'), ctrl.remove);

export default router;
