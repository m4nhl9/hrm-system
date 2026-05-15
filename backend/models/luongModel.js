import pool from '../config/db.js';

// Lấy bảng lương theo kỳ công
export const getBangLuong = async (idkycong) => {
  const result = await pool.query(`
    SELECT bl.*, nv.HOTEN, pb.TENPB, cv.TENCV
    FROM tb_BANGLUONG bl
    JOIN tb_NHANVIEN nv ON bl.MANV = nv.MANV
    LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
    LEFT JOIN tb_CHUCVU cv ON nv.IDCV = cv.IDCV
    WHERE bl.IDKYCONG = $1
    ORDER BY nv.HOTEN
  `, [idkycong]);
  return result.rows;
};

// Lấy danh sách kỳ công
export const getAllKyCong = async () => {
  const result = await pool.query('SELECT * FROM tb_KYCONG ORDER BY IDKYCONG DESC');
  return result.rows;
};

// Tạo kỳ công
export const createKyCong = async (data) => {
  const { idkycong, thang, nam, ngaycongtrongthang } = data;
  const result = await pool.query(
    `INSERT INTO tb_KYCONG (IDKYCONG, THANG, NAM, NGAYCONGTRONGTHANG) VALUES ($1,$2,$3,$4) RETURNING *`,
    [idkycong, thang, nam, ngaycongtrongthang]
  );
  return result.rows[0];
};

// Tính lương cho 1 nhân viên — có chi tiết phụ cấp + khấu trừ theo phiếu lương
export const tinhLuong = async (idkycong, manv) => {
  // Lấy thông tin nhân viên
  const nvResult = await pool.query(
    'SELECT nv.*, cv.TENCV FROM tb_NHANVIEN nv LEFT JOIN tb_CHUCVU cv ON nv.IDCV = cv.IDCV WHERE nv.MANV = $1',
    [manv]
  );
  const nhanvien = nvResult.rows[0];
  if (!nhanvien) return null;

  // Lấy kỳ công
  const kcResult = await pool.query('SELECT * FROM tb_KYCONG WHERE IDKYCONG = $1', [idkycong]);
  const kycong = kcResult.rows[0];
  if (!kycong) return null;

  // Lấy lương cơ bản: ưu tiên từ hệ số lương * lương cơ sở, fallback từ hợp đồng
  let luongChinh = 0;
  const LUONG_CO_SO = 2340000; // Lương cơ sở 2024
  
  if (nhanvien.hesoluong) {
    luongChinh = parseFloat(nhanvien.hesoluong) * LUONG_CO_SO;
  } else {
    const hdResult = await pool.query(
      'SELECT LUONGCOBAN FROM tb_HOPDONG WHERE MANV = $1 ORDER BY NGAYBATDAU DESC LIMIT 1', [manv]
    );
    if (hdResult.rows[0]) luongChinh = parseFloat(hdResult.rows[0].luongcoban) || 0;
  }

  // Đếm ngày công
  const ccResult = await pool.query(`
    SELECT 
      COUNT(CASE WHEN KYHIEU = 'X' THEN 1 END) as ngay_cong,
      COUNT(CASE WHEN KYHIEU = 'P' THEN 1 END) as ngay_phep
    FROM tb_BANGCONG_NV_CT 
    WHERE MANV = $1 AND EXTRACT(MONTH FROM NGAY) = $2 AND EXTRACT(YEAR FROM NGAY) = $3
  `, [manv, kycong.thang, kycong.nam]);
  const ngayCong = parseInt(ccResult.rows[0].ngay_cong) || 0;
  const ngayPhep = parseInt(ccResult.rows[0].ngay_phep) || 0;
  const ngayCongChuan = kycong.ngaycongtrongthang || 22;

  // === CÁC KHOẢN THU NHẬP ===
  const luongTheoNgay = (luongChinh / ngayCongChuan) * (ngayCong + ngayPhep);
  
  // Phụ cấp — lấy từ bảng phụ cấp hoặc mặc định = 0
  const pcResult = await pool.query(`
    SELECT pc.TENPC, pc.SOTIEN FROM tb_NHANVIEN_PHUCAP nvpc 
    JOIN tb_PHUCAP pc ON nvpc.IDPC = pc.IDPC WHERE nvpc.MANV = $1
  `, [manv]);
  
  let phucap_trachnhiem = 0, phucap_antrua = 0, phucap_dienthoai = 0;
  let phucap_xangxe = 0, phucap_nhao = 0, phucap_nuoicon = 0;
  
  pcResult.rows.forEach(pc => {
    const name = (pc.tenpc || '').toLowerCase();
    const amount = parseFloat(pc.sotien) || 0;
    if (name.includes('trách nhiệm')) phucap_trachnhiem = amount;
    else if (name.includes('ăn') || name.includes('trưa')) phucap_antrua = amount;
    else if (name.includes('điện thoại')) phucap_dienthoai = amount;
    else if (name.includes('xăng') || name.includes('xe')) phucap_xangxe = amount;
    else if (name.includes('nhà')) phucap_nhao = amount;
    else if (name.includes('nuôi con') || name.includes('con nhỏ')) phucap_nuoicon = amount;
  });
  
  const tongPhucap = phucap_trachnhiem + phucap_antrua + phucap_dienthoai + phucap_xangxe + phucap_nhao + phucap_nuoicon;
  const tongThuNhap = luongTheoNgay + tongPhucap;

  // === CÁC KHOẢN KHẤU TRỪ ===
  // BHXH: 8%, BHYT: 1.5%, BHTN: 1% (trên lương đóng BH)
  const luongDongBH = luongChinh; // lương đóng BHBB
  const khautru_bhxh = Math.round(luongDongBH * 0.08);
  const khautru_bhyt = Math.round(luongDongBH * 0.015);
  const khautru_bhtn = Math.round(luongDongBH * 0.01);
  const khautru_thue = 0;   // Thuế TNCN — simplified
  const khautru_tamung = 0;  // Tạm ứng
  
  const tongKhauTru = khautru_bhxh + khautru_bhyt + khautru_bhtn + khautru_thue + khautru_tamung;
  const thuclanh = Math.round(tongThuNhap - tongKhauTru);

  const bangLuong = {
    idkycong, manv,
    hoten: nhanvien.hoten,
    ngaycong: ngayCong,
    luongphep: Math.round((luongChinh / ngayCongChuan) * ngayPhep),
    luongle: 0, luongchunhat: 0, luongtangca: 0,
    phucap: tongPhucap, ungluong: 0,
    thuclanh,
    // Chi tiết phụ cấp
    phucap_trachnhiem, phucap_antrua, phucap_dienthoai,
    phucap_xangxe, phucap_nhao, phucap_nuoicon,
    // Chi tiết khấu trừ
    khautru_bhxh, khautru_bhyt, khautru_bhtn, khautru_thue, khautru_tamung
  };

  // Insert hoặc update
  const existResult = await pool.query(
    'SELECT ID FROM tb_BANGLUONG WHERE IDKYCONG = $1 AND MANV = $2', [idkycong, manv]
  );

  const cols = 'HOTEN, NGAYCONG, LUONGPHEP, LUONGLE, LUONGCHUNHAT, LUONGTANGCA, PHUCAP, UNGLUONG, THUCLANH, PHUCAP_TRACHNHIEM, PHUCAP_ANTRUA, PHUCAP_DIENTHOAI, PHUCAP_XANGXE, PHUCAP_NHAO, PHUCAP_NUOICON, KHAUTRU_BHXH, KHAUTRU_BHYT, KHAUTRU_BHTN, KHAUTRU_THUE, KHAUTRU_TAMUNG';
  const vals = [bangLuong.hoten, bangLuong.ngaycong, bangLuong.luongphep, bangLuong.luongle,
    bangLuong.luongchunhat, bangLuong.luongtangca, bangLuong.phucap, bangLuong.ungluong, bangLuong.thuclanh,
    phucap_trachnhiem, phucap_antrua, phucap_dienthoai, phucap_xangxe, phucap_nhao, phucap_nuoicon,
    khautru_bhxh, khautru_bhyt, khautru_bhtn, khautru_thue, khautru_tamung];

  if (existResult.rows.length > 0) {
    await pool.query(
      `UPDATE tb_BANGLUONG SET ${cols.split(', ').map((c, i) => `${c}=$${i + 1}`).join(', ')} WHERE IDKYCONG=$${vals.length + 1} AND MANV=$${vals.length + 2}`,
      [...vals, idkycong, manv]
    );
  } else {
    await pool.query(
      `INSERT INTO tb_BANGLUONG (IDKYCONG, MANV, ${cols}) VALUES ($1,$2,${vals.map((_, i) => `$${i + 3}`).join(',')})`,
      [idkycong, manv, ...vals]
    );
  }

  return bangLuong;
};

// TÍNH LƯƠNG TẤT CẢ nhân viên trong kỳ
export const tinhLuongTatCa = async (idkycong) => {
  const nvResult = await pool.query('SELECT MANV FROM tb_NHANVIEN WHERE DATHOIVIEC IS NOT TRUE ORDER BY MANV');
  const results = [];
  const errors = [];

  for (const row of nvResult.rows) {
    try {
      const bl = await tinhLuong(idkycong, row.manv);
      if (bl) results.push(bl);
    } catch (err) {
      errors.push({ manv: row.manv, error: err.message });
    }
  }

  return { success: results.length, errors: errors.length, results, errorDetails: errors };
};
