// ============================================================
// Global Error Handler Middleware
// Bắt tất cả lỗi từ mọi luồng, trả về response đồng nhất
// ============================================================

export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

// Middleware bắt lỗi toàn cục
export const globalErrorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Đã có lỗi xảy ra trên server!';

  // Log lỗi (chỉ log chi tiết nếu lỗi hệ thống)
  if (!err.isOperational) {
    console.error('🔥 SYSTEM ERROR:', {
      url: req.originalUrl,
      method: req.method,
      error: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString()
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details && { details: err.details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// Middleware bắt async errors (wrapper)
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
