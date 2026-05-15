import pool from '../config/db.js';

// GET ALL — kèm thông tin nhân viên + phòng ban
export const getAll = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT dc.*, nv.HOTEN,
        pb1.TENPB as tenpb_cu, pb2.TENPB as tenpb_moi,
        u.USERNAME as nguoiduyet_name
      FROM tb_DIEUCHUYEN dc
      LEFT JOIN tb_NHANVIEN nv ON dc.MANV = nv.MANV
      LEFT JOIN tb_PHONGBAN pb1 ON dc.IDPB_CU = pb1.IDPB
      LEFT JOIN tb_PHONGBAN pb2 ON dc.IDPB_MOI = pb2.IDPB
      LEFT JOIN tb_USER u ON dc.NGUOIDUYET_ID = u.IDUSER
      ORDER BY dc.ngay_tao DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Lỗi lấy điều chuyển:', error);
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// GET BY NHAN VIEN
export const getByNhanVien = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT dc.*, pb1.TENPB as tenpb_cu, pb2.TENPB as tenpb_moi
      FROM tb_DIEUCHUYEN dc
      LEFT JOIN tb_PHONGBAN pb1 ON dc.IDPB_CU = pb1.IDPB
      LEFT JOIN tb_PHONGBAN pb2 ON dc.IDPB_MOI = pb2.IDPB
      WHERE dc.MANV = $1 ORDER BY dc.ngay_tao DESC
    `, [req.params.manv]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// CREATE — tạo QĐ điều chuyển (trạng thái NHAP)
export const create = async (req, res) => {
  try {
    const { soqd, ngay, manv, idpb_cu, idpb_moi, idbp_cu, idbp_moi, lydo, ghichu, chuky_nguoilap } = req.body;
    const result = await pool.query(`
      INSERT INTO tb_DIEUCHUYEN (SOQD, NGAY, MANV, IDPB_CU, IDPB_MOI, IDBP_CU, IDBP_MOI, LYDO, GHICHU, CHUKY_NGUOILAP, NGUOITAO_ID, TRANG_THAI)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'NHAP') RETURNING *
    `, [soqd, ngay, manv, idpb_cu, idpb_moi, idbp_cu, idbp_moi, lydo, ghichu, chuky_nguoilap, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Lỗi tạo điều chuyển:', error);
    res.status(500).json({ message: error.message });
  }
};

// GỬI DUYỆT — NHAP → CHO_DUYET
export const submitForApproval = async (req, res) => {
  try {
    const { soqd } = req.params;
    const result = await pool.query(`
      UPDATE tb_DIEUCHUYEN SET TRANG_THAI = 'CHO_DUYET'
      WHERE SOQD = $1 AND TRANG_THAI = 'NHAP' RETURNING *
    `, [soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể gửi duyệt' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// DUYỆT — CHO_DUYET → DA_DUYET (Manager ký)
export const approve = async (req, res) => {
  try {
    const { soqd } = req.params;
    const { chuky_nguoiduyet } = req.body;
    const result = await pool.query(`
      UPDATE tb_DIEUCHUYEN SET TRANG_THAI = 'DA_DUYET', CHUKY_NGUOIDUYET = $1, NGAY_DUYET = NOW(), NGUOIDUYET_ID = $2
      WHERE SOQD = $3 AND TRANG_THAI = 'CHO_DUYET' RETURNING *
    `, [chuky_nguoiduyet, req.user.id, soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể duyệt' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// NHÂN VIÊN KÝ XÁC NHẬN + BÀN GIAO → HOAN_THANH
export const confirm = async (req, res) => {
  try {
    const { soqd } = req.params;
    const { chuky_nhanvien, noidung_bangiao } = req.body;

    // Cập nhật QĐ
    const result = await pool.query(`
      UPDATE tb_DIEUCHUYEN SET TRANG_THAI = 'HOAN_THANH', CHUKY_NHANVIEN = $1, NOIDUNG_BANGIAO = $2
      WHERE SOQD = $3 AND TRANG_THAI = 'DA_DUYET' RETURNING *
    `, [chuky_nhanvien, noidung_bangiao, soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể xác nhận' });

    // Cập nhật phòng ban nhân viên trong tb_NHANVIEN
    const dc = result.rows[0];
    await pool.query(`UPDATE tb_NHANVIEN SET IDPB = $1 WHERE MANV = $2`, [dc.idpb_moi, dc.manv]);

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// TỪ CHỐI
export const reject = async (req, res) => {
  try {
    const { soqd } = req.params;
    const { lydo_tuchoi } = req.body;
    const result = await pool.query(`
      UPDATE tb_DIEUCHUYEN SET TRANG_THAI = 'TU_CHOI', GHICHU = COALESCE(GHICHU,'') || ' | Từ chối: ' || $1
      WHERE SOQD = $2 AND TRANG_THAI = 'CHO_DUYET' RETURNING *
    `, [lydo_tuchoi || 'Không đạt yêu cầu', soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Không thể từ chối' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

// DELETE — chỉ xóa khi ở trạng thái NHAP
export const remove = async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM tb_DIEUCHUYEN WHERE SOQD = $1 AND TRANG_THAI = 'NHAP' RETURNING *`, [req.params.soqd]);
    if (result.rows.length === 0) return res.status(400).json({ message: 'Chỉ xóa được khi ở trạng thái Nháp' });
    res.json({ message: 'Đã xóa' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
