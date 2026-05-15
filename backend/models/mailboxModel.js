import pool from '../config/db.js';

// Lấy hòm thư đến của user
export const getInbox = async (userId) => {
  const result = await pool.query(`
    SELECT m.*, 
           su.USERNAME AS sender_username, snv.HOTEN AS sender_name,
           ru.USERNAME AS receiver_username, rnv.HOTEN AS receiver_name
    FROM tb_MAILBOX m
    LEFT JOIN tb_USER su ON m.SENDER_ID = su.IDUSER
    LEFT JOIN tb_NHANVIEN snv ON su.MANV = snv.MANV
    LEFT JOIN tb_USER ru ON m.RECEIVER_ID = ru.IDUSER
    LEFT JOIN tb_NHANVIEN rnv ON ru.MANV = rnv.MANV
    WHERE m.RECEIVER_ID = $1
    ORDER BY m.SENT_AT DESC
  `, [userId]);
  return result.rows;
};

// Lấy hòm thư đã gửi
export const getSent = async (userId) => {
  const result = await pool.query(`
    SELECT m.*, 
           su.USERNAME AS sender_username, snv.HOTEN AS sender_name,
           ru.USERNAME AS receiver_username, rnv.HOTEN AS receiver_name
    FROM tb_MAILBOX m
    LEFT JOIN tb_USER su ON m.SENDER_ID = su.IDUSER
    LEFT JOIN tb_NHANVIEN snv ON su.MANV = snv.MANV
    LEFT JOIN tb_USER ru ON m.RECEIVER_ID = ru.IDUSER
    LEFT JOIN tb_NHANVIEN rnv ON ru.MANV = rnv.MANV
    WHERE m.SENDER_ID = $1
    ORDER BY m.SENT_AT DESC
  `, [userId]);
  return result.rows;
};

// Đếm thư chưa đọc
export const getUnreadCount = async (userId) => {
  const result = await pool.query(
    'SELECT COUNT(*) FROM tb_MAILBOX WHERE RECEIVER_ID = $1 AND IS_READ = FALSE',
    [userId]
  );
  return parseInt(result.rows[0].count);
};

// Gửi thư
export const sendMail = async ({ sender_id, receiver_id, subject, content, related_type, related_id }) => {
  const result = await pool.query(
    `INSERT INTO tb_MAILBOX (SENDER_ID, RECEIVER_ID, SUBJECT, CONTENT, RELATED_TYPE, RELATED_ID)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [sender_id, receiver_id, subject, content, related_type || 'GENERAL', related_id || null]
  );
  return result.rows[0];
};

// Đánh dấu đã đọc
export const markAsRead = async (id, userId) => {
  const result = await pool.query(
    'UPDATE tb_MAILBOX SET IS_READ = TRUE WHERE ID = $1 AND RECEIVER_ID = $2 RETURNING *',
    [id, userId]
  );
  return result.rows[0];
};

// Đánh dấu tất cả đã đọc
export const markAllAsRead = async (userId) => {
  await pool.query(
    'UPDATE tb_MAILBOX SET IS_READ = TRUE WHERE RECEIVER_ID = $1 AND IS_READ = FALSE',
    [userId]
  );
};

// Lấy danh sách user (cho dropdown gửi thư)
export const getReceiverList = async () => {
  const query = `
    SELECT u.IDUSER, u.USERNAME, nv.HOTEN
    FROM tb_USER u
    LEFT JOIN tb_NHANVIEN nv ON u.MANV = nv.MANV
    WHERE u.IS_ACTIVE = TRUE
    ORDER BY nv.HOTEN
  `;
  const result = await pool.query(query);
  return result.rows;
};
