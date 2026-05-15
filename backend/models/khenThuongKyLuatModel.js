import pool from '../config/db.js';

export const getAllKhenThuongKyLuat = async () => {
  const result = await pool.query(`
    SELECT kt.*, nv.HOTEN
    FROM tb_KHENTHUONG_KYLUAT kt
    JOIN tb_NHANVIEN nv ON kt.MANV = nv.MANV
    ORDER BY kt.NGAY DESC
  `);
  return result.rows;
};

export const getByNhanVien = async (manv) => {
  const result = await pool.query(
    'SELECT * FROM tb_KHENTHUONG_KYLUAT WHERE MANV = $1 ORDER BY NGAY DESC',
    [manv]
  );
  return result.rows;
};

export const createKhenThuongKyLuat = async (data) => {
  const { soquyetdinh, loai, lydo, ngay, manv } = data;
  const result = await pool.query(
    `INSERT INTO tb_KHENTHUONG_KYLUAT (SOQUYETDINH, LOAI, LYDO, NGAY, MANV)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [soquyetdinh, loai, lydo, ngay, manv]
  );
  return result.rows[0];
};

export const updateKhenThuongKyLuat = async (id, data) => {
  const { soquyetdinh, loai, lydo, ngay } = data;
  const result = await pool.query(
    'UPDATE tb_KHENTHUONG_KYLUAT SET SOQUYETDINH=$1, LOAI=$2, LYDO=$3, NGAY=$4 WHERE ID=$5 RETURNING *',
    [soquyetdinh, loai, lydo, ngay, id]
  );
  return result.rows[0];
};

export const deleteKhenThuongKyLuat = async (id) => {
  const result = await pool.query('DELETE FROM tb_KHENTHUONG_KYLUAT WHERE ID = $1 RETURNING *', [id]);
  return result.rows[0];
};
