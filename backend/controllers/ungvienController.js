import * as model from '../models/ungvienModel.js';
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';

export const getAll = asyncHandler(async (req, res) => {
  const data = await model.getAllUngVien();
  res.json(data);
});

export const getById = asyncHandler(async (req, res) => {
  const data = await model.getUngVienById(req.params.id);
  if (!data) throw new AppError('Không tìm thấy ứng viên', 404);
  res.json(data);
});

export const create = asyncHandler(async (req, res) => {
  const data = await model.createUngVien(req.body);
  res.status(201).json(data);
});

export const update = asyncHandler(async (req, res) => {
  const data = await model.updateUngVien(req.params.id, req.body);
  if (!data) throw new AppError('Không tìm thấy ứng viên', 404);
  res.json(data);
});

export const updateStatus = asyncHandler(async (req, res) => {
  const { trang_thai } = req.body;
  if (!['MOI', 'DANG_XU_LY', 'DA_NHAN_VIEC', 'TU_CHOI'].includes(trang_thai)) {
    throw new AppError('Trạng thái không hợp lệ', 400);
  }
  const data = await model.updateTrangThai(req.params.id, trang_thai);
  if (!data) throw new AppError('Không tìm thấy ứng viên', 404);
  res.json(data);
});

export const remove = asyncHandler(async (req, res) => {
  const data = await model.deleteUngVien(req.params.id);
  if (!data) throw new AppError('Không tìm thấy ứng viên', 404);
  res.json({ message: 'Xóa thành công' });
});
