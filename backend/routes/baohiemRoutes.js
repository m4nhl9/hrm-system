import express from 'express';
import * as ctrl from '../controllers/baohiemController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',              verifyToken, requirePermission('BAOHIEM', 'VIEW'), ctrl.getAll);
router.get('/nhanvien/:manv', verifyToken, requirePermission('BAOHIEM', 'VIEW'), ctrl.getByNhanVien);
router.post('/',             verifyToken, requirePermission('BAOHIEM', 'CREATE'), ctrl.create);
router.put('/:id',           verifyToken, requirePermission('BAOHIEM', 'UPDATE'), ctrl.update);
router.delete('/:id',        verifyToken, requirePermission('BAOHIEM', 'DELETE'), ctrl.remove);

export default router;
