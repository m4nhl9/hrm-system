import express from 'express';
import * as ctrl from '../controllers/ngayleController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',       verifyToken, ctrl.getAll);
router.post('/',      verifyToken, requirePermission('CAIDAT', 'UPDATE'), ctrl.create);
router.put('/:id',    verifyToken, requirePermission('CAIDAT', 'UPDATE'), ctrl.update);
router.delete('/:id', verifyToken, requirePermission('CAIDAT', 'UPDATE'), ctrl.remove);

export default router;
