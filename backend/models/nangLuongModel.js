import pool from '../config/db.js';

export const getAllNangLuong = async () => {
  const result = await pool.query(`
    SELECT nl.*, nv.HOTEN
    FROM tb_NHANVIEN_NANGLUONG nl
    JOIN tb_NHANVIEN nv ON nl.MANV = nv.MANV
    ORDER BY nl.NGAYLENLUONG DESC
  `);
  return result.rows;
};

export const getNangLuongByNhanVien = async (manv) => {
  const result = await pool.query(
    'SELECT * FROM tb_NHANVIEN_NANGLUONG WHERE MANV = $1 ORDER BY NGAYLENLUONG DESC',
    [manv]
  );
  return result.rows;
};

export const createNangLuong = async (data) => {
  const { soqd, ngayky, ngaylenluong, manv, hesoluong_cu, hesoluong_moi, lydo } = data;
  const result = await pool.query(
    `INSERT INTO tb_NHANVIEN_NANGLUONG (SOQD, NGAYKY, NGAYLENLUONG, MANV, HESOLUONG_CU, HESOLUONG_MOI, LYDO)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [soqd, ngayky, ngaylenluong, manv, hesoluong_cu, hesoluong_moi, lydo]
  );
  return result.rows[0];
};

export const deleteNangLuong = async (soqd) => {
  const result = await pool.query('DELETE FROM tb_NHANVIEN_NANGLUONG WHERE SOQD = $1 RETURNING *', [soqd]);
  return result.rows[0];
};
