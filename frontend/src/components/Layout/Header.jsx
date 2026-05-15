import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Header.css';

const pageTitles = {
  '/dashboard': 'Tổng quan',
  '/nhan-vien': 'Quản lý Nhân viên',
  '/phong-ban': 'Quản lý Phòng ban',
  '/chuc-vu': 'Quản lý Chức vụ',
  '/cham-cong': 'Chấm công',
  '/hop-dong': 'Quản lý Hợp đồng',
  '/luong': 'Bảng lương',
  '/phan-quyen': 'Phân quyền hệ thống',
  '/luong-cua-toi': 'Phiếu lương cá nhân',
  '/cham-cong-cua-toi': 'Chấm công của tôi',
  '/bao-hiem': 'Bảo hiểm',
  '/dieu-chuyen': 'Điều chuyển',
  '/nang-luong': 'Nâng lương',
  '/thoi-viec': 'Thôi việc',
  '/khen-thuong': 'Khen thưởng / Kỷ luật',
  '/cai-dat': 'Cài đặt hệ thống',
  '/nhat-ky': 'Nhật ký hệ thống',
  '/dang-ky-khuon-mat': 'Nhận diện khuôn mặt',
  '/hom-thu': 'Hòm thư nội bộ',
  '/thong-tin-ca-nhan': 'Thông tin cá nhân',
  '/giay-to': 'Hồ sơ Pháp lý',
};

const Header = ({ collapsed, onToggle, isMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  // Hỗ trợ dynamic route: /giay-to/:id → match /giay-to
  const pathKey = Object.keys(pageTitles).find(k => location.pathname.startsWith(k)) || location.pathname;
  const title = pageTitles[pathKey] || 'HRM System';

  const roleLabels = {
    ADMIN: 'Quản trị viên',
    MANAGER: 'Quản lý',
    EMPLOYEE: 'Nhân viên',
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-toggle" onClick={onToggle} id="menu-toggle-btn">
          <span className="material-symbols-outlined">
            {isMobile ? 'menu' : (collapsed ? 'menu_open' : 'menu')}
          </span>
        </button>
        <div className="header-breadcrumb">
          <h1 className="header-system-name">HRM System</h1>
          <span className="header-separator">›</span>
          <h2 className="header-page-title">{title}</h2>
        </div>
      </div>

      <div className="header-right">
        <div className="header-search">
          <span className="material-symbols-outlined search-icon">search</span>
          <input type="text" placeholder="Tìm kiếm nhanh..." />
        </div>

        <button className="header-icon-btn" title="Thông báo">
          <span className="material-symbols-outlined">notifications</span>
          <span className="notification-dot"></span>
        </button>

        <div className="header-divider"></div>

        <div className="header-user" onClick={() => navigate('/thong-tin-ca-nhan')} title="Thông tin cá nhân" style={{ cursor: 'pointer' }}>
          <div className="user-info">
            <span className="user-name">{user.hoten || user.username || 'Admin'}</span>
            <span className="user-role">{roleLabels[user.role] || user.role || 'Admin'}</span>
          </div>
          <div className="user-avatar">
            {(user.hoten || user.username || 'A').charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
