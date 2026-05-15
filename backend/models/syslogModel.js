import pool from '../config/db.js';

// Ghi log hệ thống
export const createLog = async ({ iduser, hanh_dong, bang_tac_dong, dulieu_cu, dulieu_moi }) => {
  try {
    const result = await pool.query(
      `INSERT INTO tb_SYS_LOG (IDUSER, HANH_DONG, BANG_TAC_DONG, DULIEU_CU, DULIEU_MOI)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [iduser, hanh_dong, bang_tac_dong, dulieu_cu, dulieu_moi]
    );
    return result.rows[0];
  } catch (error) {
    // Log lỗi nhưng KHÔNG throw - tránh ảnh hưởng luồng chính
    console.error('Lỗi ghi log:', error.message);
    return null;
  }
};

// Lấy tất cả log (phân trang)
export const getAllLogs = async (limit = 100, offset = 0) => {
  const result = await pool.query(`
    SELECT l.*, u.USERNAME
    FROM tb_SYS_LOG l
    LEFT JOIN tb_USER u ON l.IDUSER = u.IDUSER
    ORDER BY l.THOIGIAN DESC
    LIMIT $1 OFFSET $2
  `, [limit, offset]);
  const countResult = await pool.query('SELECT COUNT(*) FROM tb_SYS_LOG');
  return { data: result.rows, total: parseInt(countResult.rows[0].count) };
};

// Lấy log theo user
export const getLogsByUser = async (iduser) => {
  const result = await pool.query(`
    SELECT l.*, u.USERNAME
    FROM tb_SYS_LOG l
    LEFT JOIN tb_USER u ON l.IDUSER = u.IDUSER
    WHERE l.IDUSER = $1
    ORDER BY l.THOIGIAN DESC LIMIT 200
  `, [iduser]);
  return result.rows;
};

// Lấy log theo bảng
export const getLogsByTable = async (tableName) => {
  const result = await pool.query(`
    SELECT l.*, u.USERNAME
    FROM tb_SYS_LOG l
    LEFT JOIN tb_USER u ON l.IDUSER = u.IDUSER
    WHERE l.BANG_TAC_DONG = $1
    ORDER BY l.THOIGIAN DESC LIMIT 200
  `, [tableName]);
  return result.rows;
};
