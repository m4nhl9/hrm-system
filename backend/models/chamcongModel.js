import pool from '../config/db.js';

// Lấy bảng chấm công theo tháng/năm
export const getChamCongByMonth = async (thang, nam) => {
  const result = await pool.query(`
    SELECT cc.*, nv.HOTEN, pb.TENPB
    FROM tb_BANGCONG_NV_CT cc
    JOIN tb_NHANVIEN nv ON cc.MANV = nv.MANV
    LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
    WHERE EXTRACT(MONTH FROM cc.NGAY) = $1 AND EXTRACT(YEAR FROM cc.NGAY) = $2
    ORDER BY cc.NGAY DESC, nv.HOTEN ASC
  `, [thang, nam]);
  return result.rows;
};

// Lấy chấm công của 1 nhân viên theo tháng
export const getChamCongByNhanVien = async (manv, thang, nam) => {
  const result = await pool.query(`
    SELECT * FROM tb_BANGCONG_NV_CT
    WHERE MANV = $1 AND EXTRACT(MONTH FROM NGAY) = $2 AND EXTRACT(YEAR FROM NGAY) = $3
    ORDER BY NGAY ASC
  `, [manv, thang, nam]);
  return result.rows;
};

// Check-in
export const checkIn = async (data) => {
  const { manv, ngay, giovao, latitude_vao, longitude_vao, diachi_vao, anh_minh_chung, thietbi } = data;
  const result = await pool.query(
    `INSERT INTO tb_BANGCONG_NV_CT (MANV, NGAY, GIOVAO, LATITUDE_VAO, LONGITUDE_VAO, DIACHI_VAO, ANH_MINH_CHUNG, THIETBI, KYHIEU)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'X') RETURNING *`,
    [manv, ngay, giovao, latitude_vao, longitude_vao, diachi_vao, anh_minh_chung, thietbi]
  );
  return result.rows[0];
};

// Check-out
export const checkOut = async (id, data) => {
  const { giora, latitude_ra, longitude_ra, diachi_ra } = data;
  const result = await pool.query(
    `UPDATE tb_BANGCONG_NV_CT SET GIORA=$1, LATITUDE_RA=$2, LONGITUDE_RA=$3, DIACHI_RA=$4
     WHERE ID=$5 RETURNING *`,
    [giora, latitude_ra, longitude_ra, diachi_ra, id]
  );
  return result.rows[0];
};

// Tổng hợp công theo nhân viên trong tháng
export const tongHopCong = async (thang, nam) => {
  const result = await pool.query(`
    SELECT 
      nv.MANV, nv.HOTEN, pb.TENPB,
      COUNT(CASE WHEN cc.KYHIEU = 'X' THEN 1 END) as ngay_cong,
      COUNT(CASE WHEN cc.KYHIEU = 'P' THEN 1 END) as ngay_phep,
      COUNT(CASE WHEN cc.KYHIEU = 'V' THEN 1 END) as ngay_vang,
      COUNT(cc.ID) as tong_ngay
    FROM tb_NHANVIEN nv
    LEFT JOIN tb_BANGCONG_NV_CT cc ON nv.MANV = cc.MANV 
      AND EXTRACT(MONTH FROM cc.NGAY) = $1 
      AND EXTRACT(YEAR FROM cc.NGAY) = $2
    LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
    WHERE nv.DATHOIVIEC = FALSE
    GROUP BY nv.MANV, nv.HOTEN, pb.TENPB
    ORDER BY nv.HOTEN
  `, [thang, nam]);
  return result.rows;
};

// Lấy chấm công hôm nay của 1 nhân viên
export const getTodayRecord = async (manv) => {
  const result = await pool.query(
    `SELECT * FROM tb_BANGCONG_NV_CT WHERE MANV = $1 AND NGAY = CURRENT_DATE ORDER BY ID DESC LIMIT 1`,
    [manv]
  );
  return result.rows[0];
};
