import * as NhanVienModel from '../models/nhanvienModel.js';
import { createUserForEmployee } from '../models/userModel.js';
import { createLog } from '../models/syslogModel.js';
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';

export const getAll = asyncHandler(async (req, res) => {
  const data = await NhanVienModel.getAllNhanVien();
  res.json(data);
});

export const getById = asyncHandler(async (req, res) => {
  const data = await NhanVienModel.getNhanVienById(req.params.id);
  if (!data) throw new AppError('Không tìm thấy nhân viên', 404);
  res.json(data);
});

export const create = asyncHandler(async (req, res) => {
  const { hoten, cccd } = req.body;
  if (!hoten) throw new AppError('Họ tên là bắt buộc', 400);
  if (!cccd) throw new AppError('CCCD là bắt buộc (dùng làm mật khẩu mặc định)', 400);

  let data;
  try {
    data = await NhanVienModel.createNhanVien(req.body);
  } catch (err) {
    if (err.message?.includes('duplicate') || err.message?.includes('unique')) {
      throw new AppError('CCCD đã tồn tại trong hệ thống. Vui lòng kiểm tra lại.', 400);
    }
    throw err;
  }

  // Tự động tạo tài khoản (username = cccd, password = cccd)
  try {
    const username = cccd;
    await createUserForEmployee(data.manv, username, cccd, req.user.id);
  } catch (err) {
    console.error('Lỗi tạo tài khoản tự động:', err.message);
  }

  // Ghi log
  await createLog({
    iduser: req.user.id,
    hanh_dong: 'Thêm nhân viên mới',
    bang_tac_dong: 'tb_NHANVIEN',
    dulieu_cu: null,
    dulieu_moi: JSON.stringify({ manv: data.manv, hoten, cccd })
  });

  res.status(201).json({ message: 'Thêm nhân viên thành công. Tài khoản: ' + cccd + ' / Mật khẩu: CCCD', data });
});

export const update = asyncHandler(async (req, res) => {
  const data = await NhanVienModel.updateNhanVien(req.params.id, req.body);
  if (!data) throw new AppError('Không tìm thấy nhân viên', 404);

  await createLog({
    iduser: req.user.id,
    hanh_dong: 'Cập nhật nhân viên',
    bang_tac_dong: 'tb_NHANVIEN',
    dulieu_cu: null,
    dulieu_moi: JSON.stringify({ manv: data.manv, hoten: data.hoten })
  });

  res.json({ message: 'Cập nhật nhân viên thành công', data });
});

export const remove = asyncHandler(async (req, res) => {
  const data = await NhanVienModel.deleteNhanVien(req.params.id);
  if (!data) throw new AppError('Không tìm thấy nhân viên', 404);
  res.json({ message: 'Đã cho nhân viên nghỉ việc', data });
});

export const search = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) throw new AppError('Thiếu từ khóa tìm kiếm', 400);
  const data = await NhanVienModel.searchNhanVien(q);
  res.json(data);
});

// Nhân viên tự cập nhật thông tin cá nhân
export const updateProfile = asyncHandler(async (req, res) => {
  const data = await NhanVienModel.updateProfile(req.user.manv, req.body);
  if (!data) throw new AppError('Không tìm thấy nhân viên', 404);
  res.json({ message: 'Cập nhật thông tin cá nhân thành công', data });
});
