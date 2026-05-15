import pool from '../config/db.js';

export const getAll = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT kt.*, nv.HOTEN, u.USERNAME as nguoiduyet_name
      FROM tb_KHENTHUONGKYLUAT kt
      LEFT JOIN tb_NHANVIEN nv ON kt.MANV = nv.MANV
      LEFT JOIN tb_USER u ON kt.NGUOIDUYET_ID = u.IDUSER
      ORDER BY kt.ngay_tao DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getByNhanVien = async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM tb_KHENTHUONGKYLUAT WHERE MANV = $1 ORDER BY ngay_tao DESC`, [req.params.manv]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// Nhân viên tự xem thưởng/phạt của mình
export const getMy = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM tb_KHENTHUONGKYLUAT 
      WHERE MANV = $1 AND TRANG_THAI = 'DA_DUYET'
      ORDER BY ngay DESC
    `, [req.user.manv]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const { soquyetdinh, loai, lydo, ngay, manv, sotien, chuky_nguoilap } = req.body;
    const result = await pool.query(`
      INSERT INTO tb_KHENTHUONGKYLUAT (SOQUYETDINH, LOAI, LYDO, NGAY, MANV, SOTIEN, CHUKY_NGUOILAP, NGUOITAO_ID, TRANG_THAI)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'NHAP') RETURNING *
    `, [soquyetdinh, loai, lydo, ngay, manv, sotien || 0, chuky_nguoilap, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const { soquyetdinh, loai, lydo, ngay, sotien } = req.body;
    const result = await pool.query(`
      UPDATE tb_KHENTHUONGKYLUAT SET SOQUYETDINH=$1, LOAI=$2, LYDO=$3, NGAY=$4, SOTIEN=$5
      WHERE ID = $6 AND TRANG_THAI = 'NHAP' RETURNING *
    `, [soquyetdinh, loai, lydo, ngay, sotien || 0, req.params.id]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Chỉ sửa được khi ở trạng thái Nháp' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const submitForApproval = async (req, res) => {
  try {
    const result = await pool.query(`UPDATE tb_KHENTHUONGKYLUAT SET TRANG_THAI = 'CHO_DUYET' WHERE ID = $1 AND TRANG_THAI = 'NHAP' RETURNING *`, [req.params.id]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể gửi duyệt' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const approve = async (req, res) => {
  try {
    const { chuky_nguoiduyet } = req.body;
    const result = await pool.query(`
      UPDATE tb_KHENTHUONGKYLUAT SET TRANG_THAI = 'DA_DUYET', CHUKY_NGUOIDUYET = $1, NGAY_DUYET = NOW(), NGUOIDUYET_ID = $2
      WHERE ID = $3 AND TRANG_THAI = 'CHO_DUYET' RETURNING *
    `, [chuky_nguoiduyet, req.user.id, req.params.id]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể duyệt' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const reject = async (req, res) => {
  try {
    const result = await pool.query(`UPDATE tb_KHENTHUONGKYLUAT SET TRANG_THAI = 'TU_CHOI' WHERE ID = $1 AND TRANG_THAI = 'CHO_DUYET' RETURNING *`, [req.params.id]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể từ chối' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM tb_KHENTHUONGKYLUAT WHERE ID = $1 AND TRANG_THAI = 'NHAP' RETURNING *`, [req.params.id]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Chỉ xóa được khi ở trạng thái Nháp' });
    res.json({ message: 'Đã xóa' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
