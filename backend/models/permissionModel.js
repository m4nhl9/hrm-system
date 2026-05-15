import pool from '../config/db.js';

// Lấy tất cả danh sách quyền trong hệ thống (catalog)
export const getAllPermissions = async () => {
  const result = await pool.query(
    'SELECT * FROM tb_PERMISSION ORDER BY NHOMPERM, CODEPERM'
  );
  return result.rows;
};

// Lấy danh sách quyền của 1 user cụ thể
export const getUserPermissions = async (iduser) => {
  const result = await pool.query(`
    SELECT p.CODEPERM, p.TENPERM, p.NHOMPERM, p.MOTA
    FROM tb_USER_PERMISSION up
    JOIN tb_PERMISSION p ON up.IDPERM = p.IDPERM
    WHERE up.IDUSER = $1
  `, [iduser]);
  return result.rows;
};

// Lấy mã quyền (codeperm) dạng mảng string cho middleware check nhanh
export const getUserPermissionCodes = async (iduser) => {
  const result = await pool.query(`
    SELECT p.CODEPERM
    FROM tb_USER_PERMISSION up
    JOIN tb_PERMISSION p ON up.IDPERM = p.IDPERM
    WHERE up.IDUSER = $1
  `, [iduser]);
  return result.rows.map(r => r.codeperm);
};

// Lấy danh sách quyền của tất cả users (cho trang Admin phân quyền)
export const getAllUsersWithPermissions = async () => {
  const result = await pool.query(`
    SELECT u.IDUSER, u.USERNAME, u.ROLE, u.IS_ACTIVE, u.MANV, nv.HOTEN,
      COALESCE(
        json_agg(
          json_build_object('codeperm', p.CODEPERM, 'tenperm', p.TENPERM, 'nhomperm', p.NHOMPERM)
        ) FILTER (WHERE p.CODEPERM IS NOT NULL),
        '[]'
      ) as permissions
    FROM tb_USER u
    LEFT JOIN tb_NHANVIEN nv ON u.MANV = nv.MANV
    LEFT JOIN tb_USER_PERMISSION up ON u.IDUSER = up.IDUSER
    LEFT JOIN tb_PERMISSION p ON up.IDPERM = p.IDPERM
    GROUP BY u.IDUSER, u.USERNAME, u.ROLE, u.IS_ACTIVE, u.MANV, nv.HOTEN
    ORDER BY u.IDUSER
  `);
  return result.rows;
};

// Gán quyền cho user (Admin thao tác)
export const grantPermission = async (iduser, codeperm, grantedBy) => {
  const result = await pool.query(`
    INSERT INTO tb_USER_PERMISSION (IDUSER, IDPERM, GRANTED_BY)
    SELECT $1, IDPERM, $3 FROM tb_PERMISSION WHERE CODEPERM = $2
    ON CONFLICT (IDUSER, IDPERM) DO NOTHING
    RETURNING *
  `, [iduser, codeperm, grantedBy]);
  return result.rows[0];
};

// Gỡ quyền khỏi user (Admin thao tác)
export const revokePermission = async (iduser, codeperm) => {
  const result = await pool.query(`
    DELETE FROM tb_USER_PERMISSION
    WHERE IDUSER = $1 AND IDPERM = (SELECT IDPERM FROM tb_PERMISSION WHERE CODEPERM = $2)
    RETURNING *
  `, [iduser, codeperm]);
  return result.rows[0];
};

// Cập nhật toàn bộ quyền cho 1 user (thay thế hết)
export const setUserPermissions = async (iduser, permCodes, grantedBy) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Xóa toàn bộ quyền cũ
    await client.query('DELETE FROM tb_USER_PERMISSION WHERE IDUSER = $1', [iduser]);

    // Gán lại danh sách quyền mới
    if (permCodes.length > 0) {
      const insertQuery = `
        INSERT INTO tb_USER_PERMISSION (IDUSER, IDPERM, GRANTED_BY)
        SELECT $1, IDPERM, $2 FROM tb_PERMISSION WHERE CODEPERM = ANY($3)
      `;
      await client.query(insertQuery, [iduser, grantedBy, permCodes]);
    }

    await client.query('COMMIT');
    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
