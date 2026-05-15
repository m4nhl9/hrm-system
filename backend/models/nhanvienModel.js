import pool from '../config/db.js';

const BASE_QUERY = `
  SELECT nv.*, pb.TENPB, bp.TENBP, cv.TENCV, td.TENTD, dt.TENDT, tg.TENTG, ca.TENCA
  FROM tb_NHANVIEN nv
  LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
  LEFT JOIN tb_BOPHAN bp ON nv.IDBP = bp.IDBP
  LEFT JOIN tb_CHUCVU cv ON nv.IDCV = cv.IDCV
  LEFT JOIN tb_TRINHDO td ON nv.IDTD = td.IDTD
  LEFT JOIN tb_DANTOC dt ON nv.IDDT = dt.IDDT
  LEFT JOIN tb_TONGIAO tg ON nv.IDTG = tg.IDTG
  LEFT JOIN tb_CA_LAMVIEC ca ON nv.IDCA = ca.IDCA
`;

export const getAllNhanVien = async () => {
  const query = BASE_QUERY + ' WHERE nv.DATHOIVIEC = FALSE ORDER BY nv.MANV DESC';
  const result = await pool.query(query);
  return result.rows;
};

export const getNhanVienById = async (id) => {
  const result = await pool.query(BASE_QUERY + ' WHERE nv.MANV = $1', [id]);
  return result.rows[0];
};

export const createNhanVien = async (data) => {
  const { hoten, gioitinh, ngaysinh, dienthoai, cccd, diachi, hinhanh, iddt, idtg, idpb, idbp, idcv, idtd, idca } = data;
  const result = await pool.query(
    `INSERT INTO tb_NHANVIEN (HOTEN, GIOITINH, NGAYSINH, DIENTHOAI, CCCD, DIACHI, HINHANH, IDDT, IDTG, IDPB, IDBP, IDCV, IDTD, IDCA)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
    [hoten, gioitinh, ngaysinh, dienthoai, cccd, diachi, hinhanh, iddt, idtg, idpb, idbp, idcv, idtd, idca]
  );
  return result.rows[0];
};

export const updateNhanVien = async (id, data) => {
  const { hoten, gioitinh, ngaysinh, dienthoai, cccd, diachi, hinhanh, iddt, idtg, idpb, idbp, idcv, idtd, idca } = data;
  const result = await pool.query(
    `UPDATE tb_NHANVIEN SET HOTEN=$1, GIOITINH=$2, NGAYSINH=$3, DIENTHOAI=$4, CCCD=$5, DIACHI=$6, HINHANH=$7,
     IDDT=$8, IDTG=$9, IDPB=$10, IDBP=$11, IDCV=$12, IDTD=$13, IDCA=$14
     WHERE MANV=$15 RETURNING *`,
    [hoten, gioitinh, ngaysinh, dienthoai, cccd, diachi, hinhanh, iddt, idtg, idpb, idbp, idcv, idtd, idca, id]
  );
  return result.rows[0];
};

// Nhân viên tự cập nhật thông tin cá nhân
export const updateProfile = async (manv, data) => {
  const { dienthoai, diachi, hinhanh } = data;
  const result = await pool.query(
    `UPDATE tb_NHANVIEN SET DIENTHOAI=$1, DIACHI=$2, HINHANH=$3, IS_PROFILE_UPDATED=TRUE
     WHERE MANV=$4 RETURNING *`,
    [dienthoai, diachi, hinhanh, manv]
  );
  return result.rows[0];
};

export const deleteNhanVien = async (id) => {
  const result = await pool.query(
    'UPDATE tb_NHANVIEN SET DATHOIVIEC = TRUE WHERE MANV = $1 RETURNING *', [id]
  );
  return result.rows[0];
};

export const searchNhanVien = async (keyword) => {
  const query = `
    SELECT nv.*, pb.TENPB, bp.TENBP, cv.TENCV
    FROM tb_NHANVIEN nv
    LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
    LEFT JOIN tb_BOPHAN bp ON nv.IDBP = bp.IDBP
    LEFT JOIN tb_CHUCVU cv ON nv.IDCV = cv.IDCV
    WHERE nv.DATHOIVIEC = FALSE
      AND (LOWER(nv.HOTEN) LIKE $1 OR nv.CCCD LIKE $1 OR nv.DIENTHOAI LIKE $1)
    ORDER BY nv.MANV DESC
  `;
  const result = await pool.query(query, [`%${keyword.toLowerCase()}%`]);
  return result.rows;
};
