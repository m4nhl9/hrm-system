import express from 'express';
import * as ctrl from '../controllers/chucvuController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',       verifyToken, requirePermission('CHUCVU', 'VIEW'), ctrl.getAll);
router.post('/',      verifyToken, requirePermission('CHUCVU', 'CREATE'), ctrl.create);
router.put('/:id',    verifyToken, requirePermission('CHUCVU', 'UPDATE'), ctrl.update);
router.delete('/:id', verifyToken, requirePermission('CHUCVU', 'DELETE'), ctrl.remove);

export default router;
