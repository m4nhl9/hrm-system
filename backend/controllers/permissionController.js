import * as PermModel from '../models/permissionModel.js';
import { invalidatePermCache } from '../middlewares/authMiddleware.js';

// GET /api/permission/catalog — Lấy danh sách tất cả quyền trong hệ thống
export const getCatalog = async (req, res) => {
  try {
    const data = await PermModel.getAllPermissions();
    res.json(data);
  } catch (error) {
    console.error('Lỗi lấy danh mục quyền:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// GET /api/permission/users — Lấy danh sách tất cả user kèm quyền
export const getAllUsersPermissions = async (req, res) => {
  try {
    const data = await PermModel.getAllUsersWithPermissions();
    res.json(data);
  } catch (error) {
    console.error('Lỗi lấy danh sách phân quyền:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// GET /api/permission/user/:id — Lấy quyền của 1 user cụ thể
export const getUserPerms = async (req, res) => {
  try {
    const data = await PermModel.getUserPermissions(req.params.id);
    res.json(data);
  } catch (error) {
    console.error('Lỗi lấy quyền user:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// PUT /api/permission/user/:id — Cập nhật toàn bộ quyền cho 1 user
export const updateUserPerms = async (req, res) => {
  try {
    const { permissions } = req.body;
    if (!Array.isArray(permissions)) {
      return res.status(400).json({ message: 'permissions phải là một mảng' });
    }
    await PermModel.setUserPermissions(req.params.id, permissions, req.user.id);

    // Invalidate cache cho user vừa thay đổi quyền
    invalidatePermCache(parseInt(req.params.id));

    const updated = await PermModel.getUserPermissions(req.params.id);
    res.json({ message: 'Cập nhật quyền thành công', permissions: updated });
  } catch (error) {
    console.error('Lỗi cập nhật quyền:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// POST /api/permission/grant — Gán 1 quyền cho user
export const grant = async (req, res) => {
  try {
    const { iduser, codeperm } = req.body;
    const result = await PermModel.grantPermission(iduser, codeperm, req.user.id);

    // Invalidate cache
    invalidatePermCache(iduser);

    res.json({ message: 'Đã gán quyền', data: result });
  } catch (error) {
    console.error('Lỗi gán quyền:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// POST /api/permission/revoke — Gỡ 1 quyền khỏi user
export const revoke = async (req, res) => {
  try {
    const { iduser, codeperm } = req.body;
    const result = await PermModel.revokePermission(iduser, codeperm);

    // Invalidate cache
    invalidatePermCache(iduser);

    if (!result) return res.status(404).json({ message: 'Không tìm thấy quyền để gỡ' });
    res.json({ message: 'Đã gỡ quyền', data: result });
  } catch (error) {
    console.error('Lỗi gỡ quyền:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// GET /api/permission/me — User tự xem quyền của mình
export const getMyPerms = async (req, res) => {
  try {
    const data = await PermModel.getUserPermissions(req.user.id);
    res.json(data);
  } catch (error) {
    console.error('Lỗi lấy quyền cá nhân:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
