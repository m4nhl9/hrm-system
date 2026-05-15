import pool from '../config/db.js';

export const getAllBoPhan = async () => {
  const result = await pool.query('SELECT * FROM tb_BOPHAN ORDER BY IDBP');
  return result.rows;
};

export const createBoPhan = async (tenbp) => {
  const result = await pool.query(
    'INSERT INTO tb_BOPHAN (TENBP) VALUES ($1) RETURNING *',
    [tenbp]
  );
  return result.rows[0];
};

export const updateBoPhan = async (id, tenbp) => {
  const result = await pool.query(
    'UPDATE tb_BOPHAN SET TENBP = $1 WHERE IDBP = $2 RETURNING *',
    [tenbp, id]
  );
  return result.rows[0];
};

export const deleteBoPhan = async (id) => {
  const result = await pool.query('DELETE FROM tb_BOPHAN WHERE IDBP = $1 RETURNING *', [id]);
  return result.rows[0];
};
