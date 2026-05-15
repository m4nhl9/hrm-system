import pool from '../config/db.js';

// Lấy tất cả ứng viên
export const getAllUngVien = async () => {
  const result = await pool.query(`
    SELECT uv.*, pb.TENPB as ten_phongban,
      (SELECT COUNT(*) FROM tb_GIAYTO gt WHERE gt.id_ungvien = uv.id) as so_giayto
    FROM tb_UNGVIEN uv
    LEFT JOIN tb_PHONGBAN pb ON uv.phongban_dukien = pb.IDPB
    ORDER BY uv.id DESC
  `);
  return result.rows;
};

// Lấy ứng viên theo ID
export const getUngVienById = async (id) => {
  const result = await pool.query(`
    SELECT uv.*, pb.TENPB as ten_phongban
    FROM tb_UNGVIEN uv
    LEFT JOIN tb_PHONGBAN pb ON uv.phongban_dukien = pb.IDPB
    WHERE uv.id = $1
  `, [id]);
  return result.rows[0];
};

// Tạo ứng viên mới
export const createUngVien = async (data) => {
  const { hoten, ngaysinh, gioitinh, sodienthoai, email, diachi, cmnd, vitri_ungtuyen, phongban_dukien, luong_dukien, ngay_nhanviec, ghi_chu } = data;
  const result = await pool.query(
    `INSERT INTO tb_UNGVIEN (hoten, ngaysinh, gioitinh, sodienthoai, email, diachi, cmnd, vitri_ungtuyen, phongban_dukien, luong_dukien, ngay_nhanviec, ghi_chu, trang_thai)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'MOI') RETURNING *`,
    [hoten, ngaysinh, gioitinh, sodienthoai, email, diachi, cmnd, vitri_ungtuyen, phongban_dukien || null, luong_dukien || null, ngay_nhanviec || null, ghi_chu]
  );
  return result.rows[0];
};

// Cập nhật ứng viên
export const updateUngVien = async (id, data) => {
  const { hoten, ngaysinh, gioitinh, sodienthoai, email, diachi, cmnd, vitri_ungtuyen, phongban_dukien, luong_dukien, ngay_nhanviec, trang_thai, ghi_chu } = data;
  const result = await pool.query(
    `UPDATE tb_UNGVIEN SET hoten=$1, ngaysinh=$2, gioitinh=$3, sodienthoai=$4, email=$5, diachi=$6, cmnd=$7,
     vitri_ungtuyen=$8, phongban_dukien=$9, luong_dukien=$10, ngay_nhanviec=$11, trang_thai=$12, ghi_chu=$13
     WHERE id=$14 RETURNING *`,
    [hoten, ngaysinh, gioitinh, sodienthoai, email, diachi, cmnd, vitri_ungtuyen, phongban_dukien || null, luong_dukien || null, ngay_nhanviec || null, trang_thai, ghi_chu, id]
  );
  return result.rows[0];
};

// Cập nhật trạng thái ứng viên
export const updateTrangThai = async (id, trang_thai) => {
  const result = await pool.query(
    'UPDATE tb_UNGVIEN SET trang_thai=$1 WHERE id=$2 RETURNING *',
    [trang_thai, id]
  );
  return result.rows[0];
};

// Xóa ứng viên
export const deleteUngVien = async (id) => {
  const result = await pool.query('DELETE FROM tb_UNGVIEN WHERE id=$1 RETURNING *', [id]);
  return result.rows[0];
};
