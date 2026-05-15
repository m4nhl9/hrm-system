import * as PhongBanModel from '../models/phongbanModel.js';
import * as NhanVienModel from '../models/nhanvienModel.js';

export const getAll = async (req, res) => {
  try {
    const data = await PhongBanModel.getAllPhongBan();
    res.json(data);
  } catch (error) {
    console.error('Lỗi lấy phòng ban:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const { tenpb, id_truongphong, id_phophong } = req.body;
    if (!tenpb) return res.status(400).json({ message: 'Tên phòng ban không được để trống' });
    const data = await PhongBanModel.createPhongBan(tenpb, id_truongphong, id_phophong);
    res.status(201).json({ message: 'Thêm phòng ban thành công', data });
  } catch (error) {
    console.error('Lỗi tạo phòng ban:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const update = async (req, res) => {
  try {
    const { tenpb, id_truongphong, id_phophong } = req.body;
    const data = await PhongBanModel.updatePhongBan(req.params.id, tenpb, id_truongphong, id_phophong);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy phòng ban' });
    res.json({ message: 'Cập nhật thành công', data });
  } catch (error) {
    console.error('Lỗi cập nhật phòng ban:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const count = await PhongBanModel.countNhanVienByPhongBan(req.params.id);
    if (count > 0) {
      return res.status(400).json({ message: `Không thể xóa. Phòng ban còn ${count} nhân viên` });
    }
    const data = await PhongBanModel.deletePhongBan(req.params.id);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy phòng ban' });
    res.json({ message: 'Xóa phòng ban thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lấy danh sách nhân viên trong phòng ban (cho dropdown chọn trưởng/phó)
export const getNhanVienByPhongBan = async (req, res) => {
  try {
    const data = await PhongBanModel.getNhanVienByPhongBan(req.params.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Lấy tất cả nhân viên (cho tạo mới PB khi chưa biết IDPB)
export const getAllNhanVien = async (req, res) => {
  try {
    const data = await NhanVienModel.getAllNhanVien();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
