import * as HopDongModel from '../models/hopdongModel.js';

export const getAll = async (req, res) => {
  try {
    const data = await HopDongModel.getAllHopDong();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getByNhanVien = async (req, res) => {
  try {
    const data = await HopDongModel.getHopDongByNhanVien(req.params.manv);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const data = await HopDongModel.createHopDong(req.body);
    res.status(201).json({ message: 'Tạo hợp đồng thành công', data });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'Số hợp đồng đã tồn tại' });
    }
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const update = async (req, res) => {
  try {
    const data = await HopDongModel.updateHopDong(req.params.sohd, req.body);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy hợp đồng' });
    res.json({ message: 'Cập nhật hợp đồng thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const data = await HopDongModel.deleteHopDong(req.params.sohd);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy hợp đồng' });
    res.json({ message: 'Xóa hợp đồng thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
