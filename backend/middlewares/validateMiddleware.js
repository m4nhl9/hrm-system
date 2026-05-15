// ============================================================
// Validation Middleware - Kiểm tra dữ liệu đầu vào
// ============================================================
import { AppError } from './errorHandler.js';

// Kiểm tra các trường bắt buộc
export const validateRequired = (...fields) => {
  return (req, res, next) => {
    const missing = fields.filter(f => {
      const val = req.body[f];
      return val === undefined || val === null || val === '';
    });
    if (missing.length > 0) {
      throw new AppError(`Thiếu trường bắt buộc: ${missing.join(', ')}`, 400);
    }
    next();
  };
};

// Kiểm tra ID param hợp lệ
export const validateIdParam = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id || (isNaN(id) && paramName === 'id')) {
      throw new AppError(`Tham số ${paramName} không hợp lệ`, 400);
    }
    next();
  };
};

// Kiểm tra email hợp lệ
export const validateEmail = (field = 'email') => {
  return (req, res, next) => {
    const email = req.body[field];
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new AppError('Email không hợp lệ', 400);
    }
    next();
  };
};

// Kiểm tra số điện thoại
export const validatePhone = (field = 'dienthoai') => {
  return (req, res, next) => {
    const phone = req.body[field];
    if (phone && !/^[0-9]{9,11}$/.test(phone.replace(/\s/g, ''))) {
      throw new AppError('Số điện thoại không hợp lệ', 400);
    }
    next();
  };
};
