import pool from '../config/db.js';

export const getAllNgayLe = async () => {
  const result = await pool.query('SELECT * FROM tb_NGAYLE ORDER BY THANG, NGAY');
  return result.rows;
};

export const getNgayLeByYear = async (nam) => {
  const result = await pool.query(
    'SELECT * FROM tb_NGAYLE WHERE NAM = $1 ORDER BY THANG, NGAY',
    [nam]
  );
  return result.rows;
};

export const createNgayLe = async (data) => {
  const { tenle, ngay, thang, nam, heso } = data;
  const result = await pool.query(
    'INSERT INTO tb_NGAYLE (TENLE, NGAY, THANG, NAM, HESO) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [tenle, ngay, thang, nam, heso || 1.0]
  );
  return result.rows[0];
};

export const updateNgayLe = async (id, data) => {
  const { tenle, ngay, thang, nam, heso } = data;
  const result = await pool.query(
    'UPDATE tb_NGAYLE SET TENLE=$1, NGAY=$2, THANG=$3, NAM=$4, HESO=$5 WHERE ID=$6 RETURNING *',
    [tenle, ngay, thang, nam, heso, id]
  );
  return result.rows[0];
};

export const deleteNgayLe = async (id) => {
  const result = await pool.query('DELETE FROM tb_NGAYLE WHERE ID = $1 RETURNING *', [id]);
  return result.rows[0];
};
