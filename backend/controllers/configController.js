import * as ConfigModel from '../models/configModel.js';

export const getAll = async (req, res) => {
  try {
    const data = await ConfigModel.getAllConfig();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getByKey = async (req, res) => {
  try {
    const data = await ConfigModel.getConfigByKey(req.params.key);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy cấu hình' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const upsert = async (req, res) => {
  try {
    const { key_config, value_config, description } = req.body;
    if (!key_config) return res.status(400).json({ message: 'Key không được để trống' });
    const data = await ConfigModel.upsertConfig(key_config, value_config, description);
    res.json({ message: 'Lưu cấu hình thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const data = await ConfigModel.deleteConfig(req.params.id);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy cấu hình' });
    res.json({ message: 'Xóa cấu hình thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
