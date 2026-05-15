import * as model from '../models/giaytoModel.js';
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';

export const getAll = asyncHandler(async (req, res) => {
  const data = await model.getAllGiayTo();
  res.json(data);
});

export const getByUngVien = asyncHandler(async (req, res) => {
  const data = await model.getGiayToByUngVien(req.params.id_ungvien);
  res.json(data);
});

export const getById = asyncHandler(async (req, res) => {
  const data = await model.getGiayToById(req.params.id);
  if (!data) throw new AppError('Không tìm thấy giấy tờ', 404);
  res.json(data);
});

export const create = asyncHandler(async (req, res) => {
  const data = await model.createGiayTo({ ...req.body, nguoi_tao: req.user.id });
  res.status(201).json(data);
});

export const update = asyncHandler(async (req, res) => {
  const data = await model.updateGiayTo(req.params.id, req.body);
  if (!data) throw new AppError('Không tìm thấy giấy tờ', 404);
  res.json(data);
});

// Gửi duyệt + ký công ty
export const submit = asyncHandler(async (req, res) => {
  const { chuky_congty } = req.body;
  if (!chuky_congty) throw new AppError('Cần chữ ký công ty', 400);
  const data = await model.submitGiayTo(req.params.id, chuky_congty);
  if (!data) throw new AppError('Giấy tờ không ở trạng thái NHẬP', 400);
  res.json(data);
});

// Ứng viên ký
export const sign = asyncHandler(async (req, res) => {
  const { chuky_ungvien } = req.body;
  if (!chuky_ungvien) throw new AppError('Cần chữ ký ứng viên', 400);
  const data = await model.signGiayTo(req.params.id, chuky_ungvien);
  if (!data) throw new AppError('Giấy tờ không ở trạng thái CHO_KY', 400);
  res.json(data);
});

// Từ chối
export const reject = asyncHandler(async (req, res) => {
  const data = await model.rejectGiayTo(req.params.id);
  if (!data) throw new AppError('Không tìm thấy giấy tờ', 404);
  res.json(data);
});

export const remove = asyncHandler(async (req, res) => {
  const data = await model.deleteGiayTo(req.params.id);
  if (!data) throw new AppError('Không tìm thấy giấy tờ', 404);
  res.json({ message: 'Xóa thành công' });
});
