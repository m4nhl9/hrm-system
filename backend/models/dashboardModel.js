import pool from '../config/db.js';

export const getStats = async () => {
  // Tổng nhân viên đang làm
  const nvResult = await pool.query(
    'SELECT COUNT(*) as total FROM tb_NHANVIEN WHERE DATHOIVIEC = FALSE'
  );
  
  // Tổng phòng ban
  const pbResult = await pool.query('SELECT COUNT(*) as total FROM tb_PHONGBAN');
  
  // Chấm công hôm nay
  const ccResult = await pool.query(
    "SELECT COUNT(DISTINCT MANV) as total FROM tb_BANGCONG_NV_CT WHERE NGAY = CURRENT_DATE"
  );

  // Tổng nhân viên nghỉ việc
  const thoiviecResult = await pool.query(
    'SELECT COUNT(*) as total FROM tb_NHANVIEN WHERE DATHOIVIEC = TRUE'
  );

  return {
    tongNhanVien: parseInt(nvResult.rows[0].total),
    tongPhongBan: parseInt(pbResult.rows[0].total),
    chamCongHomNay: parseInt(ccResult.rows[0].total),
    nhanVienThoiViec: parseInt(thoiviecResult.rows[0].total),
  };
};

// Thống kê nhân viên theo phòng ban
export const getNVByPhongBan = async () => {
  const result = await pool.query(`
    SELECT pb.TENPB as name, COUNT(nv.MANV) as value
    FROM tb_PHONGBAN pb
    LEFT JOIN tb_NHANVIEN nv ON pb.IDPB = nv.IDPB AND nv.DATHOIVIEC = FALSE
    GROUP BY pb.IDPB, pb.TENPB
    ORDER BY value DESC
  `);
  return result.rows;
};

// Thống kê chấm công 7 ngày gần nhất
export const getChamCong7Ngay = async () => {
  const result = await pool.query(`
    SELECT NGAY::TEXT as name, COUNT(DISTINCT MANV) as value
    FROM tb_BANGCONG_NV_CT
    WHERE NGAY >= CURRENT_DATE - INTERVAL '6 days'
    GROUP BY NGAY
    ORDER BY NGAY ASC
  `);
  return result.rows;
};

// Nhân viên mới gần đây (dựa trên hợp đồng)
export const getNhanVienMoi = async () => {
  const result = await pool.query(`
    SELECT nv.MANV, nv.HOTEN, nv.HINHANH, pb.TENPB, cv.TENCV, hd.NGAYBATDAU
    FROM tb_NHANVIEN nv
    LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
    LEFT JOIN tb_CHUCVU cv ON nv.IDCV = cv.IDCV
    LEFT JOIN tb_HOPDONG hd ON nv.MANV = hd.MANV
    WHERE nv.DATHOIVIEC = FALSE
    ORDER BY nv.MANV DESC
    LIMIT 5
  `);
  return result.rows;
};
