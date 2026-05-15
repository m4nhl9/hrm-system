import * as DashboardModel from '../models/dashboardModel.js';

export const getStats = async (req, res) => {
  try {
    const data = await DashboardModel.getStats();
    res.json(data);
  } catch (error) {
    console.error('Lỗi lấy thống kê:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getNVByPhongBan = async (req, res) => {
  try {
    const data = await DashboardModel.getNVByPhongBan();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getChamCong7Ngay = async (req, res) => {
  try {
    const data = await DashboardModel.getChamCong7Ngay();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getNhanVienMoi = async (req, res) => {
  try {
    const data = await DashboardModel.getNhanVienMoi();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
