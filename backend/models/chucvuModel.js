import pool from '../config/db.js';

export const getAllChucVu = async () => {
  const result = await pool.query('SELECT * FROM tb_CHUCVU ORDER BY IDCV');
  return result.rows;
};

export const createChucVu = async (tencv) => {
  const result = await pool.query(
    'INSERT INTO tb_CHUCVU (TENCV) VALUES ($1) RETURNING *',
    [tencv]
  );
  return result.rows[0];
};

export const updateChucVu = async (id, tencv) => {
  const result = await pool.query(
    'UPDATE tb_CHUCVU SET TENCV = $1 WHERE IDCV = $2 RETURNING *',
    [tencv, id]
  );
  return result.rows[0];
};

export const deleteChucVu = async (id) => {
  const result = await pool.query('DELETE FROM tb_CHUCVU WHERE IDCV = $1 RETURNING *', [id]);
  return result.rows[0];
};
