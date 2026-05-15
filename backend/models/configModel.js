import pool from '../config/db.js';

export const getAllConfig = async () => {
  const result = await pool.query('SELECT * FROM tb_CONFIG ORDER BY KEY_CONFIG');
  return result.rows;
};

export const getConfigByKey = async (key) => {
  const result = await pool.query('SELECT * FROM tb_CONFIG WHERE KEY_CONFIG = $1', [key]);
  return result.rows[0];
};

export const upsertConfig = async (key, value, description) => {
  const result = await pool.query(
    `INSERT INTO tb_CONFIG (KEY_CONFIG, VALUE_CONFIG, DESCRIPTION) VALUES ($1, $2, $3)
     ON CONFLICT (KEY_CONFIG) DO UPDATE SET VALUE_CONFIG = $2, DESCRIPTION = $3
     RETURNING *`,
    [key, value, description]
  );
  return result.rows[0];
};

export const deleteConfig = async (id) => {
  const result = await pool.query('DELETE FROM tb_CONFIG WHERE ID = $1 RETURNING *', [id]);
  return result.rows[0];
};
