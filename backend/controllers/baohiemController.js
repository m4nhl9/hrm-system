import * as BaoHiemModel from '../models/baohiemModel.js';

export const getAll = async (req, res) => {
  try {
    const data = await BaoHiemModel.getAllBaoHiem();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getByNhanVien = async (req, res) => {
  try {
    const data = await BaoHiemModel.getBaoHiemByNhanVien(req.params.manv);
    res.json(data || {});
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const { sobh, manv } = req.body;
    if (!sobh || !manv) return res.status(400).json({ message: 'Số BH và nhân viên không được để trống' });
    const data = await BaoHiemModel.createBaoHiem(req.body);
    res.status(201).json({ message: 'Thêm bảo hiểm thành công', data });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'Số bảo hiểm hoặc nhân viên đã tồn tại' });
    }
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const update = async (req, res) => {
  try {
    const data = await BaoHiemModel.updateBaoHiem(req.params.id, req.body);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy bảo hiểm' });
    res.json({ message: 'Cập nhật thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const data = await BaoHiemModel.deleteBaoHiem(req.params.id);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy bảo hiểm' });
    res.json({ message: 'Xóa bảo hiểm thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
