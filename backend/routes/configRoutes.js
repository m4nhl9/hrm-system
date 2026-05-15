import express from 'express';
import * as ctrl from '../controllers/configController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',         verifyToken, requirePermission('CAIDAT', 'VIEW'), ctrl.getAll);
router.get('/:key',     verifyToken, requirePermission('CAIDAT', 'VIEW'), ctrl.getByKey);
router.post('/',        verifyToken, requirePermission('CAIDAT', 'UPDATE'), ctrl.upsert);
router.put('/:id',      verifyToken, requirePermission('CAIDAT', 'UPDATE'), ctrl.upsert);
router.delete('/:id',   verifyToken, requirePermission('CAIDAT', 'UPDATE'), ctrl.remove);

export default router;
