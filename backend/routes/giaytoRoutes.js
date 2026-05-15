import express from 'express';
import * as ctrl from '../controllers/giaytoController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/',                verifyToken, requirePermission('GIAYTO', 'VIEW'),   ctrl.getAll);
router.get('/ungvien/:id_ungvien', verifyToken, requirePermission('GIAYTO', 'VIEW'), ctrl.getByUngVien);
router.get('/:id',             verifyToken, requirePermission('GIAYTO', 'VIEW'),   ctrl.getById);
router.post('/',               verifyToken, requirePermission('GIAYTO', 'CREATE'), ctrl.create);
router.put('/:id',             verifyToken, requirePermission('GIAYTO', 'UPDATE'), ctrl.update);
router.patch('/:id/submit',    verifyToken, requirePermission('GIAYTO', 'UPDATE'), ctrl.submit);
router.patch('/:id/sign',      verifyToken, requirePermission('GIAYTO', 'UPDATE'), ctrl.sign);
router.patch('/:id/reject',    verifyToken, requirePermission('GIAYTO', 'UPDATE'), ctrl.reject);
router.delete('/:id',          verifyToken, requirePermission('GIAYTO', 'DELETE'), ctrl.remove);

export default router;
