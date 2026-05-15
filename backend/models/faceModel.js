import pool from '../config/db.js';

export const getFaceByNhanVien = async (manv) => {
  const result = await pool.query('SELECT * FROM tb_NHANVIEN_FACE WHERE MANV = $1', [manv]);
  return result.rows[0];
};

export const getAllFaces = async () => {
  const result = await pool.query(`
    SELECT f.*, nv.HOTEN
    FROM tb_NHANVIEN_FACE f
    JOIN tb_NHANVIEN nv ON f.MANV = nv.MANV
    ORDER BY f.UPDATED_AT DESC
  `);
  return result.rows;
};

export const upsertFace = async (manv, faceDescriptor, imageSample) => {
  const result = await pool.query(
    `INSERT INTO tb_NHANVIEN_FACE (MANV, FACE_DESCRIPTOR, IMAGE_SAMPLE, UPDATED_AT)
     VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
     ON CONFLICT (MANV) DO UPDATE SET
       FACE_DESCRIPTOR = $2, IMAGE_SAMPLE = $3, UPDATED_AT = CURRENT_TIMESTAMP
     RETURNING *`,
    [manv, faceDescriptor, imageSample]
  );
  return result.rows[0];
};

export const deleteFace = async (manv) => {
  const result = await pool.query('DELETE FROM tb_NHANVIEN_FACE WHERE MANV = $1 RETURNING *', [manv]);
  return result.rows[0];
};
