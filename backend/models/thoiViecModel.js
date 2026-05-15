import pool from '../config/db.js';

export const getAllThoiViec = async () => {
  const result = await pool.query(`
    SELECT tv.*, nv.HOTEN, pb.TENPB
    FROM tb_NHANVIEN_THOIVIEC tv
    JOIN tb_NHANVIEN nv ON tv.MANV = nv.MANV
    LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
    ORDER BY tv.NGAYNGHI DESC
  `);
  return result.rows;
};

export const getThoiViecByNhanVien = async (manv) => {
  const result = await pool.query(
    'SELECT * FROM tb_NHANVIEN_THOIVIEC WHERE MANV = $1 ORDER BY NGAYNGHI DESC',
    [manv]
  );
  return result.rows;
};

export const createThoiViec = async (data) => {
  const { soqd, ngaynopdon, ngaynghi, manv, lydo, ghichu } = data;
  const result = await pool.query(
    `INSERT INTO tb_NHANVIEN_THOIVIEC (SOQD, NGAYNOPDON, NGAYNGHI, MANV, LYDO, GHICHU)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [soqd, ngaynopdon, ngaynghi, manv, lydo, ghichu]
  );
  return result.rows[0];
};

export const deleteThoiViec = async (soqd) => {
  const result = await pool.query('DELETE FROM tb_NHANVIEN_THOIVIEC WHERE SOQD = $1 RETURNING *', [soqd]);
  return result.rows[0];
};
