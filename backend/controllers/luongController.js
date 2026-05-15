import * as LuongModel from '../models/luongModel.js';
import pool from '../config/db.js';

export const getBangLuong = async (req, res) => {
  try {
    const data = await LuongModel.getBangLuong(req.params.idkycong);
    res.json(data);
  } catch (error) {
    console.error('Lỗi lấy bảng lương:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getAllKyCong = async (req, res) => {
  try {
    const data = await LuongModel.getAllKyCong();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const createKyCong = async (req, res) => {
  try {
    const { thang, nam, ngaycongtrongthang } = req.body;
    const idkycong = parseInt(`${nam}${String(thang).padStart(2, '0')}`);
    const data = await LuongModel.createKyCong({ idkycong, thang, nam, ngaycongtrongthang: ngaycongtrongthang || 22 });
    res.status(201).json({ message: 'Tạo kỳ công thành công', data });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'Kỳ công này đã tồn tại' });
    }
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Tính lương cho 1 nhân viên
export const tinhLuong = async (req, res) => {
  try {
    const { idkycong, manv } = req.body;
    const data = await LuongModel.tinhLuong(idkycong, manv);
    if (!data) return res.status(400).json({ message: 'Không tìm thấy nhân viên hoặc kỳ công' });
    res.json({ message: 'Tính lương thành công', data });
  } catch (error) {
    console.error('Lỗi tính lương:', error);
    res.status(500).json({ message: 'Lỗi tính lương: ' + error.message });
  }
};

// Tính lương TẤT CẢ nhân viên trong kỳ
export const tinhLuongTatCa = async (req, res) => {
  try {
    const { idkycong } = req.body;
    if (!idkycong) return res.status(400).json({ message: 'Thiếu mã kỳ công' });
    const result = await LuongModel.tinhLuongTatCa(idkycong);
    res.json({
      message: `Đã tính lương cho ${result.success} nhân viên` + (result.errors > 0 ? `, ${result.errors} lỗi` : ''),
      ...result
    });
  } catch (error) {
    console.error('Lỗi tính lương tất cả:', error);
    res.status(500).json({ message: 'Lỗi: ' + error.message });
  }
};

// NV ký xác nhận phiếu lương
export const signPayslip = async (req, res) => {
  try {
    const { chuky_nhanvien } = req.body;
    if (!chuky_nhanvien) return res.status(400).json({ message: 'Cần chữ ký' });
    const result = await pool.query(
      'UPDATE tb_BANGLUONG SET CHUKY_NHANVIEN = $1 WHERE ID = $2 AND MANV = $3 RETURNING *',
      [chuky_nhanvien, req.params.id, req.user.manv]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy phiếu lương' });
    res.json({ message: 'Đã ký xác nhận', data: result.rows[0] });
  } catch (error) {
    console.error('Lỗi ký phiếu lương:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

