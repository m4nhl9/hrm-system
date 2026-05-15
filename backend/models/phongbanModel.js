import pool from '../config/db.js';

export const getAllPhongBan = async () => {
  const result = await pool.query(`
    SELECT pb.*, 
           tp.HOTEN as ten_truongphong,
           pp.HOTEN as ten_phophong,
           (SELECT COUNT(*) FROM tb_NHANVIEN nv WHERE nv.IDPB = pb.IDPB AND nv.DATHOIVIEC = FALSE) as so_nhanvien
    FROM tb_PHONGBAN pb
    LEFT JOIN tb_NHANVIEN tp ON pb.ID_TRUONGPHONG = tp.MANV
    LEFT JOIN tb_NHANVIEN pp ON pb.ID_PHOPHONG = pp.MANV
    ORDER BY pb.IDPB
  `);
  return result.rows;
};

export const getPhongBanById = async (id) => {
  const result = await pool.query('SELECT * FROM tb_PHONGBAN WHERE IDPB = $1', [id]);
  return result.rows[0];
};

export const createPhongBan = async (tenpb, id_truongphong, id_phophong) => {
  const result = await pool.query(
    'INSERT INTO tb_PHONGBAN (TENPB, ID_TRUONGPHONG, ID_PHOPHONG) VALUES ($1, $2, $3) RETURNING *',
    [tenpb, id_truongphong || null, id_phophong || null]
  );
  return result.rows[0];
};

export const updatePhongBan = async (id, tenpb, id_truongphong, id_phophong) => {
  const result = await pool.query(
    'UPDATE tb_PHONGBAN SET TENPB = $1, ID_TRUONGPHONG = $2, ID_PHOPHONG = $3 WHERE IDPB = $4 RETURNING *',
    [tenpb, id_truongphong || null, id_phophong || null, id]
  );
  return result.rows[0];
};

export const deletePhongBan = async (id) => {
  const result = await pool.query('DELETE FROM tb_PHONGBAN WHERE IDPB = $1 RETURNING *', [id]);
  return result.rows[0];
};

// Đếm số nhân viên trong phòng ban
export const countNhanVienByPhongBan = async (id) => {
  const result = await pool.query(
    'SELECT COUNT(*) as total FROM tb_NHANVIEN WHERE IDPB = $1 AND DATHOIVIEC = FALSE',
    [id]
  );
  return parseInt(result.rows[0].total);
};

// Lấy nhân viên trong phòng ban (dùng cho dropdown chọn trưởng/phó)
export const getNhanVienByPhongBan = async (idpb) => {
  const result = await pool.query(
    'SELECT MANV, HOTEN FROM tb_NHANVIEN WHERE IDPB = $1 AND DATHOIVIEC = FALSE ORDER BY HOTEN',
    [idpb]
  );
  return result.rows;
};
