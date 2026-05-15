import pool from '../config/db.js';

export const getAll = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT nl.*, nv.HOTEN, u.USERNAME as nguoiduyet_name
      FROM tb_NANGLUONG nl
      LEFT JOIN tb_NHANVIEN nv ON nl.MANV = nv.MANV
      LEFT JOIN tb_USER u ON nl.NGUOIDUYET_ID = u.IDUSER
      ORDER BY nl.ngay_tao DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getByNhanVien = async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM tb_NANGLUONG WHERE MANV = $1 ORDER BY ngay_tao DESC`, [req.params.manv]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const { soqd, ngayky, ngaylenluong, manv, hesoluong_cu, hesoluong_moi, lydo, chuky_nguoilap } = req.body;
    const result = await pool.query(`
      INSERT INTO tb_NANGLUONG (SOQD, NGAYKY, NGAYLENLUONG, MANV, HESOLUONG_CU, HESOLUONG_MOI, LYDO, CHUKY_NGUOILAP, NGUOITAO_ID, TRANG_THAI)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'NHAP') RETURNING *
    `, [soqd, ngayky, ngaylenluong, manv, hesoluong_cu, hesoluong_moi, lydo, chuky_nguoilap, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitForApproval = async (req, res) => {
  try {
    const result = await pool.query(`UPDATE tb_NANGLUONG SET TRANG_THAI = 'CHO_DUYET' WHERE SOQD = $1 AND TRANG_THAI = 'NHAP' RETURNING *`, [req.params.soqd]);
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
      UPDATE tb_NANGLUONG SET TRANG_THAI = 'DA_DUYET', CHUKY_NGUOIDUYET = $1, NGAY_DUYET = NOW(), NGUOIDUYET_ID = $2
      WHERE SOQD = $3 AND TRANG_THAI = 'CHO_DUYET' RETURNING *
    `, [chuky_nguoiduyet, req.user.id, req.params.soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể duyệt' });

    // Cập nhật hệ số lương trong tb_NHANVIEN
    const nl = result.rows[0];
    await pool.query(`UPDATE tb_NHANVIEN SET HESOLUONG = $1 WHERE MANV = $2`, [nl.hesoluong_moi, nl.manv]);

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const reject = async (req, res) => {
  try {
    const result = await pool.query(`UPDATE tb_NANGLUONG SET TRANG_THAI = 'TU_CHOI' WHERE SOQD = $1 AND TRANG_THAI = 'CHO_DUYET' RETURNING *`, [req.params.soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể từ chối' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM tb_NANGLUONG WHERE SOQD = $1 AND TRANG_THAI = 'NHAP' RETURNING *`, [req.params.soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Chỉ xóa được khi ở trạng thái Nháp' });
    res.json({ message: 'Đã xóa' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
