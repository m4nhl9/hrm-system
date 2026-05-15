import pool from '../config/db.js';

// Lấy tất cả giấy tờ của 1 ứng viên
export const getGiayToByUngVien = async (id_ungvien) => {
  const result = await pool.query(`
    SELECT gt.*, uv.hoten as ten_ungvien
    FROM tb_GIAYTO gt
    LEFT JOIN tb_UNGVIEN uv ON gt.id_ungvien = uv.id
    WHERE gt.id_ungvien = $1
    ORDER BY gt.id DESC
  `, [id_ungvien]);
  return result.rows;
};

// Lấy tất cả giấy tờ (admin view)
export const getAllGiayTo = async () => {
  const result = await pool.query(`
    SELECT gt.*, uv.hoten as ten_ungvien, uv.vitri_ungtuyen, uv.trang_thai as trang_thai_uv
    FROM tb_GIAYTO gt
    LEFT JOIN tb_UNGVIEN uv ON gt.id_ungvien = uv.id
    ORDER BY gt.id DESC
  `);
  return result.rows;
};

// Lấy 1 giấy tờ theo ID
export const getGiayToById = async (id) => {
  const result = await pool.query(`
    SELECT gt.*, uv.hoten as ten_ungvien, uv.ngaysinh, uv.cmnd, uv.diachi,
           uv.sodienthoai, uv.email, uv.vitri_ungtuyen, uv.luong_dukien,
           uv.ngay_nhanviec, pb.TENPB as ten_phongban
    FROM tb_GIAYTO gt
    LEFT JOIN tb_UNGVIEN uv ON gt.id_ungvien = uv.id
    LEFT JOIN tb_PHONGBAN pb ON uv.phongban_dukien = pb.IDPB
    WHERE gt.id = $1
  `, [id]);
  return result.rows[0];
};

// Tạo giấy tờ mới
export const createGiayTo = async (data) => {
  const { id_ungvien, loai, tieu_de, noi_dung, nguoi_tao } = data;
  const result = await pool.query(
    `INSERT INTO tb_GIAYTO (id_ungvien, loai, tieu_de, noi_dung, trang_thai, nguoi_tao)
     VALUES ($1,$2,$3,$4,'NHAP',$5) RETURNING *`,
    [id_ungvien, loai, tieu_de, noi_dung, nguoi_tao]
  );
  return result.rows[0];
};

// Cập nhật nội dung giấy tờ
export const updateGiayTo = async (id, data) => {
  const { tieu_de, noi_dung } = data;
  const result = await pool.query(
    'UPDATE tb_GIAYTO SET tieu_de=$1, noi_dung=$2 WHERE id=$3 RETURNING *',
    [tieu_de, noi_dung, id]
  );
  return result.rows[0];
};

// Gửi duyệt (NHAP → CHO_KY)
export const submitGiayTo = async (id, chuky_congty) => {
  const result = await pool.query(
    `UPDATE tb_GIAYTO SET trang_thai='CHO_KY', chuky_congty=$1
     WHERE id=$2 AND trang_thai='NHAP' RETURNING *`,
    [chuky_congty, id]
  );
  return result.rows[0];
};

// Ứng viên ký (CHO_KY → DA_KY)
export const signGiayTo = async (id, chuky_ungvien) => {
  const result = await pool.query(
    `UPDATE tb_GIAYTO SET trang_thai='DA_KY', chuky_ungvien=$1, ngay_ky=NOW()
     WHERE id=$2 AND trang_thai='CHO_KY' RETURNING *`,
    [chuky_ungvien, id]
  );
  return result.rows[0];
};

// Từ chối
export const rejectGiayTo = async (id) => {
  const result = await pool.query(
    `UPDATE tb_GIAYTO SET trang_thai='TU_CHOI' WHERE id=$1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};

// Xóa
export const deleteGiayTo = async (id) => {
  const result = await pool.query('DELETE FROM tb_GIAYTO WHERE id=$1 RETURNING *', [id]);
  return result.rows[0];
};
