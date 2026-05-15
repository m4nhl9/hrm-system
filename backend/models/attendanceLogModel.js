import pool from '../config/db.js';

// Ghi log giờ đến
export const logCheckIn = async (manv) => {
  const result = await pool.query(
    `INSERT INTO tb_ATTENDANCE_LOG (MANV, NGAY, GIO_DEN, GHI_CHU)
     VALUES ($1, CURRENT_DATE, CURRENT_TIME, 'Check-in') RETURNING *`,
    [manv]
  );
  return result.rows[0];
};

// Ghi log giờ về
export const logCheckOut = async (manv) => {
  // Cập nhật bản ghi cuối cùng của ngày hôm nay
  const result = await pool.query(
    `UPDATE tb_ATTENDANCE_LOG SET GIO_VE = CURRENT_TIME, GHI_CHU = 'Check-in + Check-out'
     WHERE ID = (
       SELECT ID FROM tb_ATTENDANCE_LOG
       WHERE MANV = $1 AND NGAY = CURRENT_DATE AND GIO_VE IS NULL
       ORDER BY ID DESC LIMIT 1
     ) RETURNING *`,
    [manv]
  );
  // Nếu không có bản ghi check-in, tạo mới chỉ có giờ về
  if (result.rows.length === 0) {
    const newResult = await pool.query(
      `INSERT INTO tb_ATTENDANCE_LOG (MANV, NGAY, GIO_VE, GHI_CHU)
       VALUES ($1, CURRENT_DATE, CURRENT_TIME, 'Chỉ check-out') RETURNING *`,
      [manv]
    );
    return newResult.rows[0];
  }
  return result.rows[0];
};

// Lấy nhật ký chấm công cá nhân
export const getByNhanVien = async (manv, thang, nam) => {
  const result = await pool.query(`
    SELECT al.*, nv.HOTEN
    FROM tb_ATTENDANCE_LOG al
    JOIN tb_NHANVIEN nv ON al.MANV = nv.MANV
    WHERE al.MANV = $1 AND EXTRACT(MONTH FROM al.NGAY) = $2 AND EXTRACT(YEAR FROM al.NGAY) = $3
    ORDER BY al.NGAY DESC
  `, [manv, thang, nam]);
  return result.rows;
};

// Lấy nhật ký chấm công tất cả (admin)
export const getAll = async (thang, nam) => {
  const query = `
    SELECT al.*, nv.HOTEN, pb.TENPB
    FROM tb_ATTENDANCE_LOG al
    JOIN tb_NHANVIEN nv ON al.MANV = nv.MANV
    LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
    WHERE EXTRACT(MONTH FROM al.NGAY) = $1 AND EXTRACT(YEAR FROM al.NGAY) = $2
    ORDER BY al.NGAY DESC, nv.HOTEN ASC
  `;
  const result = await pool.query(query, [thang, nam]);
  return result.rows;
};

// Lấy bản ghi hôm nay của nhân viên
export const getTodayLog = async (manv) => {
  const result = await pool.query(
    'SELECT * FROM tb_ATTENDANCE_LOG WHERE MANV = $1 AND NGAY = CURRENT_DATE ORDER BY ID DESC LIMIT 1',
    [manv]
  );
  return result.rows[0];
};
