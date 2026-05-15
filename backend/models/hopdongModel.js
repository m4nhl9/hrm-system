import pool from '../config/db.js';

export const getAllHopDong = async () => {
  const result = await pool.query(`
    SELECT hd.*, nv.HOTEN
    FROM tb_HOPDONG hd
    JOIN tb_NHANVIEN nv ON hd.MANV = nv.MANV
    ORDER BY hd.NGAYKY DESC
  `);
  return result.rows;
};

export const getHopDongByNhanVien = async (manv) => {
  const result = await pool.query(
    'SELECT * FROM tb_HOPDONG WHERE MANV = $1 ORDER BY NGAYKY DESC',
    [manv]
  );
  return result.rows;
};

export const createHopDong = async (data) => {
  const { sohd, ngayky, ngaybatdau, ngayketthuc, lanky, noidung, hesoluong, luongcoban, manv } = data;
  const result = await pool.query(
    `INSERT INTO tb_HOPDONG (SOHD, NGAYKY, NGAYBATDAU, NGAYKETTHUC, LANKY, NOIDUNG, HESOLUONG, LUONGCOBAN, MANV)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [sohd, ngayky, ngaybatdau, ngayketthuc, lanky, noidung, hesoluong, luongcoban, manv]
  );
  return result.rows[0];
};

export const updateHopDong = async (sohd, data) => {
  const { ngayky, ngaybatdau, ngayketthuc, lanky, noidung, hesoluong, luongcoban } = data;
  const result = await pool.query(
    `UPDATE tb_HOPDONG SET NGAYKY=$1, NGAYBATDAU=$2, NGAYKETTHUC=$3, LANKY=$4, NOIDUNG=$5, HESOLUONG=$6, LUONGCOBAN=$7
     WHERE SOHD=$8 RETURNING *`,
    [ngayky, ngaybatdau, ngayketthuc, lanky, noidung, hesoluong, luongcoban, sohd]
  );
  return result.rows[0];
};

export const deleteHopDong = async (sohd) => {
  const result = await pool.query('DELETE FROM tb_HOPDONG WHERE SOHD = $1 RETURNING *', [sohd]);
  return result.rows[0];
};
