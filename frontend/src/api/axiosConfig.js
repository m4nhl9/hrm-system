import axios from 'axios';

// ============================================
// 🌐 API Configuration - Hỗ trợ Cloud + Local
// ============================================

const DOMAIN = 'lequocmanh2380614616.id.vn';
const API_PORT = 5000;

// Tự động nhận diện môi trường
const hostname = window.location.hostname;
const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168');

// VITE_API_URL được set khi deploy lên Vercel (trỏ đến Render backend)
const CLOUD_API_URL = import.meta.env.VITE_API_URL || '';

let baseURL;
if (CLOUD_API_URL && !isLocal) {
  // Production Cloud: Dùng Render backend URL
  baseURL = CLOUD_API_URL;
} else if (!isLocal) {
  // Production Cloudflare Tunnel (backup)
  baseURL = `https://api.${DOMAIN}/api`;
} else {
  // Development: Dùng localhost hoặc IP mạng LAN
  baseURL = `http://${hostname}:${API_PORT}/api`;
}

console.log(`🌐 API Base URL: ${baseURL}`);
console.log(`🔒 Mode: ${isLocal ? 'DEVELOPMENT' : 'PRODUCTION'}`);

const API = axios.create({
  baseURL,
  timeout: 30000, // 30s timeout
  withCredentials: false, // Dùng JWT token trong header, không cần cookies
});

// Tự động gắn token vào header
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Xử lý response errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    // Token hết hạn hoặc không hợp lệ → về login
    if (status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      return Promise.reject(error);
    }

    // Cần đổi mật khẩu lần đầu → về login
    if (status === 403 && data?.requirePasswordChange) {
      localStorage.clear();
      window.location.href = '/login';
      return Promise.reject(error);
    }

    // 403 permission → KHÔNG redirect, chỉ reject để component xử lý
    return Promise.reject(error);
  }
);

export default API;
