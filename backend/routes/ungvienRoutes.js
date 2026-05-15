import express from 'express';
import * as ctrl from '../controllers/ungvienController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',       verifyToken, requirePermission('UNGVIEN', 'VIEW'),   ctrl.getAll);
router.get('/:id',    verifyToken, requirePermission('UNGVIEN', 'VIEW'),   ctrl.getById);
router.post('/',      verifyToken, requirePermission('UNGVIEN', 'CREATE'), ctrl.create);
router.put('/:id',    verifyToken, requirePermission('UNGVIEN', 'UPDATE'), ctrl.update);
router.patch('/:id/status', verifyToken, requirePermission('UNGVIEN', 'UPDATE'), ctrl.updateStatus);
router.delete('/:id', verifyToken, requirePermission('UNGVIEN', 'DELETE'), ctrl.remove);

export default router;
