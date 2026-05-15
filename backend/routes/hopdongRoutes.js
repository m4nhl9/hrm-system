import express from 'express';
import * as ctrl from '../controllers/hopdongController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',       verifyToken, requirePermission('HOPDONG', 'VIEW'), ctrl.getAll);
router.get('/nhanvien/:manv', verifyToken, requirePermission('HOPDONG', 'VIEW'), ctrl.getByNhanVien);
router.post('/',      verifyToken, requirePermission('HOPDONG', 'CREATE'), ctrl.create);
router.put('/:id',    verifyToken, requirePermission('HOPDONG', 'UPDATE'), ctrl.update);
router.delete('/:id', verifyToken, requirePermission('HOPDONG', 'DELETE'), ctrl.remove);

export default router;
