import express from 'express';
import * as ctrl from '../controllers/bophanController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',       verifyToken, requirePermission('PHONGBAN', 'VIEW'), ctrl.getAll);
router.post('/',      verifyToken, requirePermission('PHONGBAN', 'CREATE'), ctrl.create);
router.put('/:id',    verifyToken, requirePermission('PHONGBAN', 'UPDATE'), ctrl.update);
router.delete('/:id', verifyToken, requirePermission('PHONGBAN', 'DELETE'), ctrl.remove);

export default router;
