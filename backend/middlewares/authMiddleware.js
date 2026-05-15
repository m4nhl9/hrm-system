import jwt from 'jsonwebtoken';
import { getUserPermissionCodes } from '../models/permissionModel.js';

// ============================================================
// Permission Cache (in-memory, TTL 5 phút)
// ============================================================
const permCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function getCachedPermissions(userId) {
  const cached = permCache.get(userId);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.perms;
  }
  const perms = await getUserPermissionCodes(userId);
  permCache.set(userId, { perms, ts: Date.now() });
  return perms;
}

// Invalidate cache khi Admin thay đổi quyền
export function invalidatePermCache(userId) {
  if (userId) {
    permCache.delete(userId);
  } else {
    permCache.clear(); // clear all
  }
}

// ============================================================
// Middleware 1: Xác thực Token (Authentication)
// ============================================================
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Không có token xác thực' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
  }
};

// ============================================================
// Middleware 2: Kiểm tra bắt buộc đổi mật khẩu lần đầu
// ============================================================
export const checkFirstLogin = (req, res, next) => {
  if (req.user.isFirstLogin) {
    return res.status(403).json({
      message: 'Bạn cần đổi mật khẩu trước khi sử dụng hệ thống',
      requirePasswordChange: true
    });
  }
  next();
};

// ============================================================
// Middleware 3: Kiểm tra Role cứng
// ============================================================
export const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện thao tác này' });
  }
  next();
};

export const requireManagerOrAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
    return res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này' });
  }
  next();
};

// ============================================================
// Middleware 4: Kiểm tra quyền ĐỘNG — chuẩn MODULE_ACTION
// ADMIN luôn bypass, MANAGER/EMPLOYEE check từ cache
// ============================================================
// Sử dụng: requirePermission('NHANVIEN', 'VIEW')
// Hoặc:    requirePermission('CHAMCONG', 'CREATE')
export const requirePermission = (module, action) => {
  return async (req, res, next) => {
    try {
      // ADMIN bypass tất cả
      if (req.user.role === 'ADMIN') return next();

      const requiredCode = `${module}_${action}`;
      const userPerms = await getCachedPermissions(req.user.id);

      if (!userPerms.includes(requiredCode)) {
        return res.status(403).json({
          message: `Không có quyền: ${module}.${action}`
        });
      }

      next();
    } catch (error) {
      console.error('Lỗi kiểm tra quyền:', error);
      return res.status(500).json({ message: 'Lỗi hệ thống khi kiểm tra quyền' });
    }
  };
};

// ============================================================
// Middleware 5: Scope theo phòng ban
// Inject scopeFilter vào req để Model dùng lọc dữ liệu
// ============================================================
// ADMIN     → scopeFilter = null (thấy tất cả)
// MANAGER   → scopeFilter = { idpb: X } (thấy phòng mình quản lý)
// EMPLOYEE  → scopeFilter = { manv: X } (chỉ thấy bản thân)
export const requireDepartmentScope = (req, res, next) => {
  if (req.user.role === 'ADMIN') {
    req.scopeFilter = null; // Toàn quyền
    return next();
  }

  if (req.user.role === 'MANAGER') {
    // Manager thấy nhân viên phòng mình
    // idpb được nhúng vào JWT từ authController
    req.scopeFilter = { idpb: req.user.idpb };
    return next();
  }

  // EMPLOYEE chỉ thấy bản thân
  req.scopeFilter = { manv: req.user.manv };
  next();
};

// ============================================================
// Middleware 6: Bảo vệ dữ liệu cá nhân
// Cho phép: chính mình HOẶC có quyền module
// ============================================================
export const requireSelfOrPermission = (module, action) => {
  return async (req, res, next) => {
    try {
      const requestedManv = parseInt(req.params.manv || req.params.id);
      const userManv = req.user.manv;

      // Chính mình → cho phép
      if (requestedManv === userManv) return next();
      // ADMIN → bypass
      if (req.user.role === 'ADMIN') return next();

      // Kiểm tra quyền
      const requiredCode = `${module}_${action}`;
      const userPerms = await getCachedPermissions(req.user.id);
      if (userPerms.includes(requiredCode)) {
        return next();
      }

      return res.status(403).json({
        message: 'Bạn chỉ được phép truy cập dữ liệu của chính mình'
      });
    } catch (error) {
      console.error('Lỗi kiểm tra quyền dữ liệu:', error);
      return res.status(500).json({ message: 'Lỗi hệ thống' });
    }
  };
};
