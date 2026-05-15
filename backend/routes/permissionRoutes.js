import express from 'express';
import * as ctrl from '../controllers/permissionController.js';
import { verifyToken, requirePermission } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Danh sách tất cả quyền trong hệ thống (catalog)
router.get('/catalog', verifyToken, requirePermission('PHANQUYEN', 'VIEW'), ctrl.getCatalog);

// Danh sách users + quyền
router.get('/users', verifyToken, requirePermission('PHANQUYEN', 'VIEW'), ctrl.getAllUsersPermissions);

// Quyền của 1 user
router.get('/user/:id', verifyToken, requirePermission('PHANQUYEN', 'VIEW'), ctrl.getUserPerms);

// Cập nhật toàn bộ quyền cho 1 user
router.put('/user/:id', verifyToken, requirePermission('PHANQUYEN', 'UPDATE'), ctrl.updateUserPerms);

// Gán 1 quyền
router.post('/grant', verifyToken, requirePermission('PHANQUYEN', 'UPDATE'), ctrl.grant);

// Gỡ 1 quyền
router.post('/revoke', verifyToken, requirePermission('PHANQUYEN', 'UPDATE'), ctrl.revoke);

export default router;
