import * as BoPhanModel from '../models/bophanModel.js';

export const getAll = async (req, res) => {
  try {
    const data = await BoPhanModel.getAllBoPhan();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const { tenbp } = req.body;
    if (!tenbp) return res.status(400).json({ message: 'Tên bộ phận không được để trống' });
    const data = await BoPhanModel.createBoPhan(tenbp);
    res.status(201).json({ message: 'Thêm bộ phận thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const update = async (req, res) => {
  try {
    const { tenbp } = req.body;
    const data = await BoPhanModel.updateBoPhan(req.params.id, tenbp);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy bộ phận' });
    res.json({ message: 'Cập nhật thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const data = await BoPhanModel.deleteBoPhan(req.params.id);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy bộ phận' });
    res.json({ message: 'Xóa bộ phận thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
