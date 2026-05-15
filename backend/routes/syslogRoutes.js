import express from 'express';
import * as ctrl from '../controllers/syslogController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',            verifyToken, requirePermission('NHATKY', 'VIEW'), ctrl.getAll);
router.get('/user/:iduser', verifyToken, requirePermission('NHATKY', 'VIEW'), ctrl.getByUser);
router.get('/table/:table', verifyToken, requirePermission('NHATKY', 'VIEW'), ctrl.getByTable);

export default router;
