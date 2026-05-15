import pool from '../config/db.js';

export const findUserByUsername = async (username) => {
  const result = await pool.query(
    'SELECT * FROM tb_USER WHERE USERNAME = $1 AND IS_ACTIVE = TRUE',
    [username]
  );
  return result.rows[0];
};

export const getUserById = async (iduser) => {
  const result = await pool.query(
    'SELECT * FROM tb_USER WHERE IDUSER = $1',
    [iduser]
  );
  return result.rows[0];
};

export const updateLastLogin = async (userId) => {
  await pool.query(
    'UPDATE tb_USER SET LAST_LOGIN = CURRENT_TIMESTAMP WHERE IDUSER = $1',
    [userId]
  );
};

export const updatePassword = async (userId, hashedPassword) => {
  await pool.query(
    'UPDATE tb_USER SET PASSWORD = $1 WHERE IDUSER = $2',
    [hashedPassword, userId]
  );
};

export const clearFirstLogin = async (userId) => {
  await pool.query(
    'UPDATE tb_USER SET IS_FIRST_LOGIN = FALSE WHERE IDUSER = $1',
    [userId]
  );
};

// Tạo user cho nhân viên (mật khẩu = CCCD)
export const createUserForEmployee = async (manv, username, cccd, grantedBy) => {
  const bcrypt = await import('bcryptjs');
  const hashedPassword = await bcrypt.default.hash(cccd, 10);
  const result = await pool.query(
    `INSERT INTO tb_USER (USERNAME, PASSWORD, MANV, ROLE, IS_ACTIVE, IS_FIRST_LOGIN)
     VALUES ($1, $2, $3, 'EMPLOYEE', TRUE, TRUE) RETURNING *`,
    [username, hashedPassword, manv]
  );
  return result.rows[0];
};

// Lấy tất cả user (cho Admin quản lý)
export const getAllUsers = async () => {
  const query = `
    SELECT u.IDUSER, u.USERNAME, u.ROLE, u.IS_ACTIVE, u.LAST_LOGIN, u.IS_FIRST_LOGIN,
           nv.HOTEN, nv.MANV
    FROM tb_USER u
    LEFT JOIN tb_NHANVIEN nv ON u.MANV = nv.MANV
    ORDER BY u.IDUSER
  `;
  const result = await pool.query(query);
  return result.rows;
};
