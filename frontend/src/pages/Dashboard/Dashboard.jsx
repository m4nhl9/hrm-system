import React, { useState, useEffect, useRef } from 'react';
import API from '../../api/axiosConfig';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({ tongNhanVien: 0, tongPhongBan: 0, chamCongHomNay: 0, nhanVienThoiViec: 0 });
  const [nvByPB, setNvByPB] = useState([]);
  const [nvMoi, setNvMoi] = useState([]);
  const [chamCong7Ngay, setChamCong7Ngay] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const refreshTimerRef = useRef(null);

  // === Đồng hồ realtime ===
  useEffect(() => {
    const clockTimer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // === Fetch data + auto-refresh 60s ===
  const fetchData = async () => {
    try {
      const [statsRes, pbRes, moiRes, cc7Res] = await Promise.all([
        API.get('/dashboard/stats'),
        API.get('/dashboard/nv-phongban'),
        API.get('/dashboard/nhanvien-moi'),
        API.get('/dashboard/chamcong-7ngay').catch(() => ({ data: [] })),
      ]);
      setStats(statsRes.data);
      setNvByPB(pbRes.data);
      setNvMoi(moiRes.data);
      setChamCong7Ngay(cc7Res.data || []);
    } catch (error) {
      console.error('Lỗi tải dữ liệu dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    refreshTimerRef.current = setInterval(fetchData, 60000); // Auto-refresh 60s
    return () => clearInterval(refreshTimerRef.current);
  }, []);

  // === Format helpers ===
  const formatTime = (date) => {
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  const formatDate = (date) => {
    const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    return `${days[date.getDay()]}, ${date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
  };
  const getGreeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return 'sáng';
    if (h < 18) return 'chiều';
    return 'tối';
  };

  const statCards = [
    { label: 'Tổng nhân viên', value: stats.tongNhanVien, icon: 'group', color: 'primary' },
    { label: 'Có mặt hôm nay', value: stats.chamCongHomNay, icon: 'how_to_reg', color: 'secondary' },
    { label: 'Phòng ban', value: stats.tongPhongBan, icon: 'apartment', color: 'tertiary' },
    { label: 'Đã nghỉ việc', value: stats.nhanVienThoiViec, icon: 'person_off', color: 'error' },
  ];

  const maxBarValue = Math.max(...nvByPB.map(d => parseInt(d.value) || 0), 1);
  const maxCCValue = Math.max(...chamCong7Ngay.map(d => parseInt(d.value) || 0), 1);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* === Welcome + Realtime Clock === */}
      <div className="dashboard-welcome">
        <div className="welcome-left">
          <h1>Chào buổi {getGreeting()}, {user.hoten || user.username || 'Quản lý'}</h1>
          <p>Dưới đây là tóm tắt tình hình nhân sự hôm nay.</p>
        </div>
        <div className="welcome-clock">
          <div className="clock-time">{formatTime(currentTime)}</div>
          <div className="clock-date">{formatDate(currentTime)}</div>
        </div>
      </div>

      {/* === Stat Cards === */}
      <div className="stat-cards">
        {statCards.map((card, index) => (
          <div
            className={`stat-card stat-${card.color}`}
            key={index}
            style={{ animationDelay: `${index * 0.08}s` }}
          >
            <div className="stat-card-top">
              <div className="stat-card-info">
                <span className="stat-label">{card.label}</span>
                <h2 className="stat-value">{card.value}</h2>
              </div>
              <div className={`stat-icon-wrapper stat-icon-${card.color}`}>
                <span className="material-symbols-outlined">{card.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* === Content Grid: Bar Chart + Line Chart === */}
      <div className="dashboard-grid">
        {/* Department Distribution */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '8px', verticalAlign: 'middle' }}>bar_chart</span>
              Nhân viên theo Phòng ban
            </h3>
          </div>
          <div className="card-body">
            {nvByPB.length === 0 ? (
              <div className="empty-state">
                <span className="material-symbols-outlined empty-icon">inbox</span>
                <p>Chưa có dữ liệu phòng ban</p>
              </div>
            ) : (
              <div className="bar-chart">
                {nvByPB.map((item, index) => (
                  <div className="bar-item" key={index}>
                    <div className="bar-label">{item.name}</div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${(parseInt(item.value) / maxBarValue) * 100}%`,
                          animationDelay: `${index * 0.1}s`
                        }}
                      >
                        <span className="bar-value">{item.value}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 7-Day Attendance Chart */}
        <div className="dashboard-card" style={{ animationDelay: '0.1s' }}>
          <div className="card-header">
            <h3>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '8px', verticalAlign: 'middle' }}>timeline</span>
              Chấm công 7 ngày gần đây
            </h3>
          </div>
          <div className="card-body">
            {chamCong7Ngay.length === 0 ? (
              <div className="empty-state">
                <span className="material-symbols-outlined empty-icon">event_busy</span>
                <p>Chưa có dữ liệu chấm công</p>
              </div>
            ) : (
              <div className="mini-chart">
                <div className="mini-chart-bars">
                  {chamCong7Ngay.map((item, index) => {
                    const pct = (parseInt(item.value) / maxCCValue) * 100;
                    const dayLabel = item.name ? new Date(item.name).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit' }) : '';
                    return (
                      <div className="mini-chart-col" key={index}>
                        <span className="mini-chart-value">{item.value}</span>
                        <div className="mini-chart-bar-track">
                          <div
                            className="mini-chart-bar-fill"
                            style={{ height: `${Math.max(pct, 5)}%`, animationDelay: `${index * 0.08}s` }}
                          ></div>
                        </div>
                        <span className="mini-chart-label">{dayLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* === Recent Employees (full width) === */}
      <div className="dashboard-card" style={{ animationDelay: '0.2s' }}>
        <div className="card-header">
          <h3>
            <span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '8px', verticalAlign: 'middle' }}>person_add</span>
            Nhân viên gần đây
          </h3>
        </div>
        <div className="card-body">
          {nvMoi.length === 0 ? (
            <div className="empty-state">
              <span className="material-symbols-outlined empty-icon">person_search</span>
              <p>Chưa có nhân viên</p>
            </div>
          ) : (
            <div className="recent-employees-grid">
              {nvMoi.map((nv, index) => (
                <div className="employee-card" key={index}>
                  <div className="employee-avatar">
                    {nv.hoten?.charAt(0) || '?'}
                  </div>
                  <div className="employee-info">
                    <span className="employee-name">{nv.hoten}</span>
                    <span className="employee-dept">{nv.tenpb || 'Chưa phân phòng'}</span>
                    <span className="employee-position">{nv.tencv || 'Chưa có chức vụ'}</span>
                  </div>
                  <span className="employee-id">NV{String(nv.manv).padStart(4, '0')}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
