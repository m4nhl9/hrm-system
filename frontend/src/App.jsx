import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import NhanVien from './pages/NhanVien/NhanVien';
import PhongBan from './pages/PhongBan/PhongBan';
import ChucVu from './pages/ChucVu/ChucVu';
import ChamCong from './pages/ChamCong/ChamCong';
import HopDong from './pages/HopDong/HopDong';
import Luong from './pages/Luong/Luong';
import PhanQuyen from './pages/PhanQuyen/PhanQuyen';
import LuongCuaToi from './pages/LuongCuaToi/LuongCuaToi';
import ChamCongCuaToi from './pages/ChamCongCuaToi/ChamCongCuaToi';
import BaoHiem from './pages/BaoHiem/BaoHiem';
import DieuChuyen from './pages/DieuChuyen/DieuChuyen';
import NangLuong from './pages/NangLuong/NangLuong';
import ThoiViec from './pages/ThoiViec/ThoiViec';
import KhenThuong from './pages/KhenThuong/KhenThuong';
import CaiDat from './pages/CaiDat/CaiDat';
import NhatKy from './pages/NhatKy/NhatKy';
import DangKyKhuonMat from './pages/DangKyKhuonMat/DangKyKhuonMat';
import HomThu from './pages/HomThu/HomThu';
import ThongTinCaNhan from './pages/ThongTinCaNhan/ThongTinCaNhan';

import GiayTo from './pages/GiayTo/GiayTo';

// ===================================================================
// HỆ THỐNG PHÂN QUYỀN RBAC — 3 ROLE
// ===================================================================
// ADMIN:    Toàn quyền hệ thống
// MANAGER:  Quản lý phạm vi phòng ban + chức năng cá nhân
// EMPLOYEE: Chỉ chức năng cá nhân được cấp
// ===================================================================

// Protected Route — yêu cầu đăng nhập
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
};

// Admin Only Route — chỉ ADMIN truy cập
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }
  return <Layout>{children}</Layout>;
};

// Manager Route — ADMIN + MANAGER truy cập
const ManagerRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.role === 'EMPLOYEE') {
    return <Navigate to="/dashboard" replace />;
  }
  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* ========= TRANG CHUNG (Tất cả user đăng nhập) ========= */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/hom-thu" element={<ProtectedRoute><HomThu /></ProtectedRoute>} />
        <Route path="/dang-ky-khuon-mat" element={<ProtectedRoute><DangKyKhuonMat /></ProtectedRoute>} />

        {/* ========= TRANG CÁ NHÂN (Tất cả user đăng nhập) ========= */}
        <Route path="/thong-tin-ca-nhan" element={<ProtectedRoute><ThongTinCaNhan /></ProtectedRoute>} />
        <Route path="/luong-cua-toi" element={<ProtectedRoute><LuongCuaToi /></ProtectedRoute>} />
        <Route path="/cham-cong-cua-toi" element={<ProtectedRoute><ChamCongCuaToi /></ProtectedRoute>} />

        {/* ========= TRANG MANAGER (ADMIN + MANAGER) ========= */}
        <Route path="/nhan-vien" element={<ManagerRoute><NhanVien /></ManagerRoute>} />
        <Route path="/cham-cong" element={<ManagerRoute><ChamCong /></ManagerRoute>} />
        <Route path="/hop-dong" element={<ManagerRoute><HopDong /></ManagerRoute>} />
        <Route path="/khen-thuong" element={<ManagerRoute><KhenThuong /></ManagerRoute>} />

        {/* ========= TRANG ADMIN (Chỉ ADMIN) ========= */}
        {/* Cấu trúc tổ chức */}
        <Route path="/phong-ban" element={<AdminRoute><PhongBan /></AdminRoute>} />
        <Route path="/chuc-vu" element={<AdminRoute><ChucVu /></AdminRoute>} />

        {/* Giám sát */}
        <Route path="/luong" element={<AdminRoute><Luong /></AdminRoute>} />
        <Route path="/nhat-ky" element={<AdminRoute><NhatKy /></AdminRoute>} />

        {/* Biến động nhân sự */}
        <Route path="/bao-hiem" element={<AdminRoute><BaoHiem /></AdminRoute>} />
        <Route path="/dieu-chuyen" element={<AdminRoute><DieuChuyen /></AdminRoute>} />
        <Route path="/nang-luong" element={<AdminRoute><NangLuong /></AdminRoute>} />
        <Route path="/thoi-viec" element={<AdminRoute><ThoiViec /></AdminRoute>} />

        {/* Hồ sơ pháp lý (ứng viên đã gộp vào tab Nhân viên) */}
        <Route path="/giay-to/:id_ungvien" element={<AdminRoute><GiayTo /></AdminRoute>} />

        {/* Hệ thống */}
        <Route path="/phan-quyen" element={<AdminRoute><PhanQuyen /></AdminRoute>} />
        <Route path="/cai-dat" element={<AdminRoute><CaiDat /></AdminRoute>} />

        {/* Redirect mặc định */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
