import pool from '../config/db.js';

export const getAllDieuChuyen = async () => {
  const result = await pool.query(`
    SELECT dc.*, nv.HOTEN,
      pb_cu.TENPB as TENPB_CU, pb_moi.TENPB as TENPB_MOI,
      bp_cu.TENBP as TENBP_CU, bp_moi.TENBP as TENBP_MOI
    FROM tb_NHANVIEN_DIEUCHUYEN dc
    JOIN tb_NHANVIEN nv ON dc.MANV = nv.MANV
    LEFT JOIN tb_PHONGBAN pb_cu ON dc.IDPB_CU = pb_cu.IDPB
    LEFT JOIN tb_PHONGBAN pb_moi ON dc.IDPB_MOI = pb_moi.IDPB
    LEFT JOIN tb_BOPHAN bp_cu ON dc.IDBP_CU = bp_cu.IDBP
    LEFT JOIN tb_BOPHAN bp_moi ON dc.IDBP_MOI = bp_moi.IDBP
    ORDER BY dc.NGAY DESC
  `);
  return result.rows;
};

export const getDieuChuyenByNhanVien = async (manv) => {
  const result = await pool.query(`
    SELECT dc.*,
      pb_cu.TENPB as TENPB_CU, pb_moi.TENPB as TENPB_MOI,
      bp_cu.TENBP as TENBP_CU, bp_moi.TENBP as TENBP_MOI
    FROM tb_NHANVIEN_DIEUCHUYEN dc
    LEFT JOIN tb_PHONGBAN pb_cu ON dc.IDPB_CU = pb_cu.IDPB
    LEFT JOIN tb_PHONGBAN pb_moi ON dc.IDPB_MOI = pb_moi.IDPB
    LEFT JOIN tb_BOPHAN bp_cu ON dc.IDBP_CU = bp_cu.IDBP
    LEFT JOIN tb_BOPHAN bp_moi ON dc.IDBP_MOI = bp_moi.IDBP
    WHERE dc.MANV = $1
    ORDER BY dc.NGAY DESC
  `, [manv]);
  return result.rows;
};

export const createDieuChuyen = async (data) => {
  const { soqd, ngay, manv, idpb_cu, idpb_moi, idbp_cu, idbp_moi, lydo, ghichu } = data;
  const result = await pool.query(
    `INSERT INTO tb_NHANVIEN_DIEUCHUYEN (SOQD, NGAY, MANV, IDPB_CU, IDPB_MOI, IDBP_CU, IDBP_MOI, LYDO, GHICHU)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [soqd, ngay, manv, idpb_cu, idpb_moi, idbp_cu, idbp_moi, lydo, ghichu]
  );
  return result.rows[0];
};

export const deleteDieuChuyen = async (soqd) => {
  const result = await pool.query('DELETE FROM tb_NHANVIEN_DIEUCHUYEN WHERE SOQD = $1 RETURNING *', [soqd]);
  return result.rows[0];
};
