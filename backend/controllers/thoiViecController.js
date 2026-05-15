import pool from '../config/db.js';

export const getAll = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT tv.*, nv.HOTEN, pb.TENPB, u.USERNAME as nguoiduyet_name
      FROM tb_THOIVIEC tv
      LEFT JOIN tb_NHANVIEN nv ON tv.MANV = nv.MANV
      LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
      LEFT JOIN tb_USER u ON tv.NGUOIDUYET_ID = u.IDUSER
      ORDER BY tv.ngay_tao DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getByNhanVien = async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM tb_THOIVIEC WHERE MANV = $1`, [req.params.manv]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const create = async (req, res) => {
  try {
    const { soqd, ngaynopdon, ngaynghi, manv, lydo, ghichu, chuky_nguoilap } = req.body;
    const result = await pool.query(`
      INSERT INTO tb_THOIVIEC (SOQD, NGAYNOPDON, NGAYNGHI, MANV, LYDO, GHICHU, CHUKY_NGUOILAP, NGUOITAO_ID, TRANG_THAI)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'NHAP') RETURNING *
    `, [soqd, ngaynopdon, ngaynghi, manv, lydo, ghichu, chuky_nguoilap, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitForApproval = async (req, res) => {
  try {
    const result = await pool.query(`UPDATE tb_THOIVIEC SET TRANG_THAI = 'CHO_DUYET' WHERE SOQD = $1 AND TRANG_THAI = 'NHAP' RETURNING *`, [req.params.soqd]);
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
      UPDATE tb_THOIVIEC SET TRANG_THAI = 'DA_DUYET', CHUKY_NGUOIDUYET = $1, NGAY_DUYET = NOW(), NGUOIDUYET_ID = $2
      WHERE SOQD = $3 AND TRANG_THAI = 'CHO_DUYET' RETURNING *
    `, [chuky_nguoiduyet, req.user.id, req.params.soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể duyệt' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// NV ký xác nhận + bàn giao → HOAN_THANH + đánh dấu nghỉ việc
export const confirm = async (req, res) => {
  try {
    const { chuky_nhanvien, chuky_lamchung, noidung_bangiao, taisan_bangiao } = req.body;
    const result = await pool.query(`
      UPDATE tb_THOIVIEC SET TRANG_THAI = 'HOAN_THANH',
        CHUKY_NHANVIEN = $1, CHUKY_LAMCHUNG = $2,
        NOIDUNG_BANGIAO = $3, TAISAN_BANGIAO = $4
      WHERE SOQD = $5 AND TRANG_THAI = 'DA_DUYET' RETURNING *
    `, [chuky_nhanvien, chuky_lamchung, noidung_bangiao, taisan_bangiao, req.params.soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể xác nhận' });

    // Đánh dấu nhân viên đã nghỉ việc
    await pool.query(`UPDATE tb_NHANVIEN SET DATHOIVIEC = true WHERE MANV = $1`, [result.rows[0].manv]);

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const reject = async (req, res) => {
  try {
    const result = await pool.query(`UPDATE tb_THOIVIEC SET TRANG_THAI = 'TU_CHOI' WHERE SOQD = $1 AND TRANG_THAI = 'CHO_DUYET' RETURNING *`, [req.params.soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể từ chối' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM tb_THOIVIEC WHERE SOQD = $1 AND TRANG_THAI = 'NHAP' RETURNING *`, [req.params.soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Chỉ xóa được khi ở trạng thái Nháp' });
    res.json({ message: 'Đã xóa' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
