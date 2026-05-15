import * as ChucVuModel from '../models/chucvuModel.js';

export const getAll = async (req, res) => {
  try {
    const data = await ChucVuModel.getAllChucVu();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const { tencv } = req.body;
    if (!tencv) return res.status(400).json({ message: 'Tên chức vụ không được để trống' });
    const data = await ChucVuModel.createChucVu(tencv);
    res.status(201).json({ message: 'Thêm chức vụ thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const update = async (req, res) => {
  try {
    const { tencv } = req.body;
    const data = await ChucVuModel.updateChucVu(req.params.id, tencv);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy chức vụ' });
    res.json({ message: 'Cập nhật thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const data = await ChucVuModel.deleteChucVu(req.params.id);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy chức vụ' });
    res.json({ message: 'Xóa chức vụ thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
