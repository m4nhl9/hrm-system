import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import authRoutes from './routes/authRoutes.js';
import nhanvienRoutes from './routes/nhanvienRoutes.js';
import phongbanRoutes from './routes/phongbanRoutes.js';
import bophanRoutes from './routes/bophanRoutes.js';
import chucvuRoutes from './routes/chucvuRoutes.js';
import chamcongRoutes from './routes/chamcongRoutes.js';
import luongRoutes from './routes/luongRoutes.js';
import permissionRoutes from './routes/permissionRoutes.js';
import hopdongRoutes from './routes/hopdongRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

import configRoutes from './routes/configRoutes.js';
import ngayleRoutes from './routes/ngayleRoutes.js';
import syslogRoutes from './routes/syslogRoutes.js';
import baohiemRoutes from './routes/baohiemRoutes.js';
import dieuChuyenRoutes from './routes/dieuChuyenRoutes.js';
import nangLuongRoutes from './routes/nangLuongRoutes.js';
import thoiViecRoutes from './routes/thoiViecRoutes.js';
import khenThuongKyLuatRoutes from './routes/khenThuongKyLuatRoutes.js';
import faceRoutes from './routes/faceRoutes.js';
import mailboxRoutes from './routes/mailboxRoutes.js';
import ungvienRoutes from './routes/ungvienRoutes.js';
import giaytoRoutes from './routes/giaytoRoutes.js';
import { globalErrorHandler } from './middlewares/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const DOMAIN = process.env.DOMAIN || 'lequocmanh2380614616.id.vn';
const NODE_ENV = process.env.NODE_ENV || 'development';

// ============================================
// 🛡️ BẢO MẬT - Security Middleware
// ============================================

// 1. Helmet - Bảo vệ HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: NODE_ENV === 'production' ? {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "blob:"],
      connectSrc: ["'self'", `https://${DOMAIN}`, `https://api.${DOMAIN}`],
    }
  } : false, // Tắt CSP khi development
}));

// 2. Rate Limiting - Chống brute force / DDoS
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 500, // Tối đa 500 request / 15 phút / IP
  message: { success: false, message: 'Quá nhiều request, vui lòng thử lại sau 15 phút.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limit riêng cho đăng nhập (chặt hơn)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 20, // Tối đa 20 lần đăng nhập / 15 phút / IP
  message: { success: false, message: 'Quá nhiều lần đăng nhập thất bại, vui lòng thử lại sau.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(generalLimiter);

// 3. Compression - Nén response để tăng tốc
app.use(compression());

// 4. CORS - Chỉ cho phép domain được phép
const FRONTEND_URL = process.env.FRONTEND_URL || '';

const allowedOrigins = [
  `https://${DOMAIN}`,
  `https://www.${DOMAIN}`,
  `http://${DOMAIN}`,
  // Vercel frontend URL
  ...(FRONTEND_URL ? [FRONTEND_URL] : []),
  // Cho phép localhost (luôn luôn, để dev local)
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
];

app.use(cors({
  origin: function (origin, callback) {
    // Cho phép request không có origin (mobile apps, Postman, server-to-server)
    if (!origin) return callback(null, true);
    // Cho phép các origin từ mạng LAN (192.168.x.x)
    if (/^http:\/\/192\.168\.\d+\.\d+:\d+$/.test(origin)) {
      return callback(null, true);
    }
    // Cho phép tất cả subdomain .vercel.app
    if (/\.vercel\.app$/.test(origin)) {
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error(`CORS không cho phép origin: ${origin}`));
  },
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 5. Trust proxy (cho Cloudflare Tunnel)
app.set('trust proxy', 1);

// Middleware cơ bản
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authLimiter, authRoutes); // Rate limit chặt cho đăng nhập
app.use('/api/nhanvien', nhanvienRoutes);
app.use('/api/phongban', phongbanRoutes);
app.use('/api/bophan', bophanRoutes);
app.use('/api/chucvu', chucvuRoutes);
app.use('/api/chamcong', chamcongRoutes);
app.use('/api/luong', luongRoutes);
app.use('/api/permission', permissionRoutes);
app.use('/api/hopdong', hopdongRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use('/api/config', configRoutes);
app.use('/api/ngayle', ngayleRoutes);
app.use('/api/syslog', syslogRoutes);
app.use('/api/baohiem', baohiemRoutes);
app.use('/api/dieu-chuyen', dieuChuyenRoutes);
app.use('/api/nang-luong', nangLuongRoutes);
app.use('/api/thoi-viec', thoiViecRoutes);
app.use('/api/khen-thuong-ky-luat', khenThuongKyLuatRoutes);
app.use('/api/face', faceRoutes);
app.use('/api/mailbox', mailboxRoutes);
app.use('/api/ungvien', ungvienRoutes);
app.use('/api/giayto', giaytoRoutes);

// Test route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 HRM API is running...',
    environment: NODE_ENV,
    domain: DOMAIN,
  });
});

// Security headers bổ sung
app.use((req, res, next) => {
  // Chống clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  // Chống MIME sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} không tồn tại` });
});

// Global error handler (PHẢI đặt CUỐI CÙNG)
app.use(globalErrorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log('============================================');
  console.log(`🚀 HRM API Server đang chạy`);
  console.log(`📍 Local:       http://localhost:${PORT}`);
  console.log(`🌐 Domain:      https://${DOMAIN}`);
  console.log(`🔒 Môi trường:  ${NODE_ENV}`);
  console.log(`🛡️  Helmet:      ✅ Enabled`);
  console.log(`⚡ Rate Limit:  ✅ 500 req/15min`);
  console.log(`📦 Compression: ✅ Enabled`);
  console.log('============================================');
});
