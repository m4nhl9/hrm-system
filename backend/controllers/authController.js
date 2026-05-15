import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUserByUsername, updateLastLogin, getUserById, updatePassword, clearFirstLogin } from '../models/userModel.js';
import { getUserPermissionCodes } from '../models/permissionModel.js';
import { createLog } from '../models/syslogModel.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { AppError } from '../middlewares/errorHandler.js';
import pool from '../config/db.js';

// ============================================================
// LOGIN - Đăng nhập + JWT chứa role + idpb
// ============================================================
export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    throw new AppError('Vui lòng nhập tên đăng nhập và mật khẩu', 400);
  }

  // 1. Kiểm tra username
  const user = await findUserByUsername(username);
  if (!user) {
    throw new AppError('Tên đăng nhập hoặc mật khẩu không đúng', 401);
  }

  // 2. Kiểm tra tài khoản bị khóa
  if (!user.is_active) {
    throw new AppError('Tài khoản đã bị khóa. Vui lòng liên hệ Admin', 403);
  }

  // 3. Kiểm tra mật khẩu
  const isMatch = await bcrypt.compare(password, user.password);
  const isDirectMatch = password === user.password; // Fallback cho dev

  if (!isMatch && !isDirectMatch) {
    await createLog({
      iduser: null,
      hanh_dong: `Đăng nhập thất bại: ${username}`,
      bang_tac_dong: 'tb_USER',
      dulieu_cu: null,
      dulieu_moi: JSON.stringify({ username, ip: req.ip, timestamp: new Date() })
    });
    throw new AppError('Tên đăng nhập hoặc mật khẩu không đúng', 401);
  }

  // 4. Lấy thông tin nhân viên (phòng ban, tên)
  let employee = null;
  if (user.manv) {
    const empResult = await pool.query(
      `SELECT nv.MANV, nv.HOTEN, nv.IDPB, pb.TENPB 
       FROM tb_NHANVIEN nv 
       LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB 
       WHERE nv.MANV = $1`,
      [user.manv]
    );
    employee = empResult.rows[0] || null;
  }

  // 5. Lấy danh sách quyền
  const permissions = await getUserPermissionCodes(user.iduser);

  // 6. Tạo JWT — chứa role + idpb cho scope filtering
  const token = jwt.sign(
    {
      id: user.iduser,
      username: user.username,
      role: user.role,
      manv: user.manv,
      idpb: employee?.idpb || null,
      isFirstLogin: user.is_first_login || false
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  // 7. Cập nhật lần đăng nhập cuối
  await updateLastLogin(user.iduser);

  // 8. Ghi log
  await createLog({
    iduser: user.iduser,
    hanh_dong: 'Đăng nhập thành công',
    bang_tac_dong: 'tb_USER',
    dulieu_cu: null,
    dulieu_moi: JSON.stringify({ username: user.username, ip: req.ip, timestamp: new Date() })
  });

  // 9. Trả về kết quả
  res.json({
    message: 'Đăng nhập thành công',
    token,
    user: {
      id: user.iduser,
      username: user.username,
      role: user.role,
      manv: user.manv,
      hoten: employee?.hoten || user.username,
      idpb: employee?.idpb || null,
      tenpb: employee?.tenpb || null,
      isFirstLogin: user.is_first_login || false,
      permissions
    }
  });
});

// ============================================================
// CHANGE PASSWORD
// ============================================================
export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;

  if (!oldPassword || !newPassword || !confirmPassword) {
    throw new AppError('Vui lòng nhập đầy đủ mật khẩu cũ, mới và xác nhận', 400);
  }

  if (newPassword !== confirmPassword) {
    throw new AppError('Mật khẩu mới và xác nhận không khớp', 400);
  }

  if (newPassword.length < 6) {
    throw new AppError('Mật khẩu mới phải có ít nhất 6 ký tự', 400);
  }

  if (oldPassword === newPassword) {
    throw new AppError('Mật khẩu mới không được trùng mật khẩu cũ', 400);
  }

  const user = await getUserById(req.user.id);
  if (!user) {
    throw new AppError('Không tìm thấy tài khoản', 404);
  }

  const isMatch = await bcrypt.compare(oldPassword, user.password);
  const isDirectMatch = oldPassword === user.password;

  if (!isMatch && !isDirectMatch) {
    throw new AppError('Mật khẩu cũ không đúng', 401);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await updatePassword(req.user.id, hashedPassword);
  await clearFirstLogin(req.user.id);

  await createLog({
    iduser: req.user.id,
    hanh_dong: 'Đổi mật khẩu',
    bang_tac_dong: 'tb_USER',
    dulieu_cu: null,
    dulieu_moi: JSON.stringify({ timestamp: new Date() })
  });

  // JWT mới với idpb
  const newToken = jwt.sign(
    {
      id: user.iduser,
      username: user.username,
      role: user.role,
      manv: user.manv,
      idpb: req.user.idpb || null,
      isFirstLogin: false
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({ message: 'Đổi mật khẩu thành công', token: newToken });
});

// ============================================================
// GET PROFILE - Lấy thông tin cá nhân
// ============================================================
export const getProfile = asyncHandler(async (req, res) => {
  if (!req.user.manv) {
    throw new AppError('Không tìm thấy mã nhân viên', 404);
  }

  const result = await pool.query(`
    SELECT nv.*, pb.TENPB, cv.TENCV, bp.TENBP, ca.TENCA
    FROM tb_NHANVIEN nv
    LEFT JOIN tb_PHONGBAN pb ON nv.IDPB = pb.IDPB
    LEFT JOIN tb_CHUCVU cv ON nv.IDCV = cv.IDCV
    LEFT JOIN tb_BOPHAN bp ON nv.IDBP = bp.IDBP
    LEFT JOIN tb_CA_LAMVIEC ca ON nv.IDCA = ca.IDCA
    WHERE nv.MANV = $1
  `, [req.user.manv]);

  if (!result.rows[0]) {
    throw new AppError('Không tìm thấy thông tin nhân viên', 404);
  }

  res.json(result.rows[0]);
});

// ============================================================
// UPDATE PROFILE - Tự cập nhật thông tin cá nhân
// ============================================================
export const updateProfile = asyncHandler(async (req, res) => {
  if (!req.user.manv) {
    throw new AppError('Không tìm thấy mã nhân viên', 404);
  }

  const { dienthoai, diachi, hinhanh } = req.body;

  const result = await pool.query(
    `UPDATE tb_NHANVIEN SET DIENTHOAI=$1, DIACHI=$2, HINHANH=COALESCE($3, HINHANH)
     WHERE MANV=$4 RETURNING *`,
    [dienthoai, diachi, hinhanh || null, req.user.manv]
  );

  if (!result.rows[0]) {
    throw new AppError('Không tìm thấy nhân viên', 404);
  }

  await createLog({
    iduser: req.user.id,
    hanh_dong: 'Cập nhật thông tin cá nhân',
    bang_tac_dong: 'tb_NHANVIEN',
    dulieu_cu: null,
    dulieu_moi: JSON.stringify({ dienthoai, diachi })
  });

  res.json({ message: 'Cập nhật thành công', data: result.rows[0] });
});
