import pool from '../config/db.js';

export const getAllBaoHiem = async () => {
  const result = await pool.query(`
    SELECT bh.*, nv.HOTEN
    FROM tb_BAOHIEM bh
    JOIN tb_NHANVIEN nv ON bh.MANV = nv.MANV
    ORDER BY bh.NGAYCAP DESC
  `);
  return result.rows;
};

export const getBaoHiemByNhanVien = async (manv) => {
  const result = await pool.query('SELECT * FROM tb_BAOHIEM WHERE MANV = $1', [manv]);
  return result.rows[0];
};

export const createBaoHiem = async (data) => {
  const { sobh, ngaycap, noicap, manv } = data;
  const result = await pool.query(
    'INSERT INTO tb_BAOHIEM (SOBH, NGAYCAP, NOICAP, MANV) VALUES ($1,$2,$3,$4) RETURNING *',
    [sobh, ngaycap, noicap, manv]
  );
  return result.rows[0];
};

export const updateBaoHiem = async (id, data) => {
  const { sobh, ngaycap, noicap } = data;
  const result = await pool.query(
    'UPDATE tb_BAOHIEM SET SOBH=$1, NGAYCAP=$2, NOICAP=$3 WHERE IDBH=$4 RETURNING *',
    [sobh, ngaycap, noicap, id]
  );
  return result.rows[0];
};

export const deleteBaoHiem = async (id) => {
  const result = await pool.query('DELETE FROM tb_BAOHIEM WHERE IDBH = $1 RETURNING *', [id]);
  return result.rows[0];
};
