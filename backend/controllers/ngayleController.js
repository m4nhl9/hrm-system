import * as NgayLeModel from '../models/ngayleModel.js';

export const getAll = async (req, res) => {
  try {
    const { nam } = req.query;
    const data = nam
      ? await NgayLeModel.getNgayLeByYear(parseInt(nam))
      : await NgayLeModel.getAllNgayLe();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const { tenle, ngay } = req.body;
    if (!tenle || !ngay) return res.status(400).json({ message: 'Tên lễ và ngày không được để trống' });
    const data = await NgayLeModel.createNgayLe(req.body);
    res.status(201).json({ message: 'Thêm ngày lễ thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const update = async (req, res) => {
  try {
    const data = await NgayLeModel.updateNgayLe(req.params.id, req.body);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy ngày lễ' });
    res.json({ message: 'Cập nhật thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const data = await NgayLeModel.deleteNgayLe(req.params.id);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy ngày lễ' });
    res.json({ message: 'Xóa ngày lễ thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
