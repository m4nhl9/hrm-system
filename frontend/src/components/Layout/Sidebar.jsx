import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';

// ===================================================================
// PHÂN QUYỀN RBAC: 3 nhóm Role
// ===================================================================
// 1. ADMIN    = Toàn quyền hệ thống
// 2. MANAGER  = Quản lý phạm vi phòng ban (HR, Trưởng phòng)
// 3. EMPLOYEE = Chỉ chức năng cá nhân được cấp
// ===================================================================

const adminMenuItems = [
  { path: '/dashboard', icon: 'dashboard', label: 'Tổng quan', group: 'Tổng quan' },
  { path: '/hom-thu', icon: 'mail', label: 'Hòm thư', group: 'Tổng quan' },

  { path: '/nhan-vien', icon: 'group', label: 'Nhân viên', group: 'Nhân sự' },
  { path: '/phong-ban', icon: 'apartment', label: 'Phòng ban', group: 'Nhân sự' },
  { path: '/chuc-vu', icon: 'work', label: 'Chức vụ', group: 'Nhân sự' },
  { path: '/hop-dong', icon: 'description', label: 'Hợp đồng', group: 'Nhân sự' },

  { path: '/cham-cong', icon: 'schedule', label: 'Chấm công', group: 'Giám sát' },
  { path: '/luong', icon: 'payments', label: 'Bảng lương', group: 'Giám sát' },
  { path: '/nhat-ky', icon: 'history', label: 'Nhật ký hệ thống', group: 'Giám sát' },

  { path: '/dieu-chuyen', icon: 'swap_horiz', label: 'Điều chuyển', group: 'Biến động' },
  { path: '/nang-luong', icon: 'trending_up', label: 'Nâng lương', group: 'Biến động' },
  { path: '/khen-thuong', icon: 'emoji_events', label: 'Khen thưởng / Kỷ luật', group: 'Biến động' },
  { path: '/thoi-viec', icon: 'person_off', label: 'Thôi việc', group: 'Biến động' },
  { path: '/bao-hiem', icon: 'shield', label: 'Bảo hiểm', group: 'Biến động' },

  { path: '/dang-ky-khuon-mat', icon: 'face', label: 'Nhận diện khuôn mặt', group: 'Hệ thống' },
  { path: '/phan-quyen', icon: 'admin_panel_settings', label: 'Phân quyền', group: 'Hệ thống' },
  { path: '/cai-dat', icon: 'settings', label: 'Cài đặt', group: 'Hệ thống' },
];

const managerMenuItems = [
  { path: '/dashboard', icon: 'dashboard', label: 'Tổng quan', group: 'Tổng quan' },
  { path: '/hom-thu', icon: 'mail', label: 'Hòm thư', group: 'Tổng quan' },

  { path: '/nhan-vien', icon: 'group', label: 'Nhân viên', group: 'Quản lý' },
  { path: '/cham-cong', icon: 'schedule', label: 'Chấm công', group: 'Quản lý' },
  { path: '/hop-dong', icon: 'description', label: 'Hợp đồng', group: 'Quản lý' },
  { path: '/khen-thuong', icon: 'emoji_events', label: 'Khen thưởng / Kỷ luật', group: 'Quản lý' },

  { path: '/cham-cong-cua-toi', icon: 'fingerprint', label: 'Chấm công của tôi', group: 'Cá nhân' },
  { path: '/luong-cua-toi', icon: 'account_balance_wallet', label: 'Lương của tôi', group: 'Cá nhân' },
  { path: '/dang-ky-khuon-mat', icon: 'face', label: 'Đăng ký khuôn mặt', group: 'Cá nhân' },
];

const employeeMenuItems = [
  { path: '/dashboard', icon: 'dashboard', label: 'Tổng quan', group: 'Cá nhân' },
  { path: '/cham-cong-cua-toi', icon: 'fingerprint', label: 'Chấm công của tôi', group: 'Cá nhân' },
  { path: '/luong-cua-toi', icon: 'account_balance_wallet', label: 'Lương của tôi', group: 'Cá nhân' },
  { path: '/hom-thu', icon: 'mail', label: 'Hòm thư', group: 'Cá nhân' },
  { path: '/dang-ky-khuon-mat', icon: 'face', label: 'Đăng ký khuôn mặt', group: 'Cá nhân' },
];

const Sidebar = ({ collapsed, onToggle, isMobile, mobileOpen, onNavClick }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Chọn menu theo role
  const menuItems = user.role === 'ADMIN' ? adminMenuItems
                   : user.role === 'MANAGER' ? managerMenuItems
                   : employeeMenuItems;

  // Nhóm menu
  const groupedMenu = {};
  menuItems.forEach(item => {
    if (!groupedMenu[item.group]) groupedMenu[item.group] = [];
    groupedMenu[item.group].push(item);
  });

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const sidebarClass = [
    'sidebar',
    collapsed ? 'collapsed' : '',
    isMobile ? 'mobile-sidebar' : '',
    isMobile && mobileOpen ? 'mobile-open' : '',
  ].filter(Boolean).join(' ');

  return (
    <aside className={sidebarClass}>
      {/* Logo Header */}
      <div className="sidebar-header" onClick={isMobile ? undefined : onToggle}>
        <div className="sidebar-logo-icon">
          <span className="material-symbols-outlined">corporate_fare</span>
        </div>
        {(!collapsed || isMobile) && (
          <div className="sidebar-logo-text">
            <h2>HRM Corporate</h2>
            <span>Phần mềm nhân sự</span>
          </div>
        )}
        {isMobile && (
          <button className="mobile-close-btn" onClick={onToggle} aria-label="Đóng menu">
            <span className="material-symbols-outlined">close</span>
          </button>
        )}
      </div>

      {/* User Info — click to open profile */}
      {(!collapsed || isMobile) && (
        <NavLink to="/thong-tin-ca-nhan" className="sidebar-user-info" onClick={onNavClick} style={{ textDecoration: 'none' }}>
          <div className="sidebar-user-avatar">
            <span className="material-symbols-outlined">account_circle</span>
          </div>
          <div className="sidebar-user-detail">
            <span className="sidebar-user-name">{user.hoten || user.username || 'User'}</span>
            <span className="sidebar-user-role">
              {user.role === 'ADMIN' ? 'Quản trị viên' : user.role === 'MANAGER' ? 'Quản lý' : 'Nhân viên'}
              {user.tenpb ? ` • ${user.tenpb}` : ''}
            </span>
          </div>
        </NavLink>
      )}

      {/* Navigation */}
      <nav className="sidebar-nav">
        {Object.entries(groupedMenu).map(([group, items]) => (
          <div key={group} className="nav-group">
            {(!collapsed || isMobile) && <div className="nav-group-title">{group}</div>}
            <ul>
              {items.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    title={collapsed && !isMobile ? item.label : ''}
                    onClick={onNavClick}
                  >
                    <span className="material-symbols-outlined nav-icon">{item.icon}</span>
                    {(!collapsed || isMobile) && <span className="nav-label">{item.label}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="sidebar-bottom">
        <div className="sidebar-divider"></div>
        <NavLink to="/hom-thu" className="nav-link sidebar-bottom-link" onClick={onNavClick}>
          <span className="material-symbols-outlined nav-icon">help</span>
          {(!collapsed || isMobile) && <span className="nav-label">Hỗ trợ</span>}
        </NavLink>
        <button className="nav-link logout-btn" onClick={handleLogout} title={collapsed && !isMobile ? 'Đăng xuất' : ''}>
          <span className="material-symbols-outlined nav-icon">logout</span>
          {(!collapsed || isMobile) && <span className="nav-label">Đăng xuất</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
