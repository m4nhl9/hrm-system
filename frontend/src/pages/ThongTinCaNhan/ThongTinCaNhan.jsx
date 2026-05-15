import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';
import './ThongTinCaNhan.css';

const ThongTinCaNhan = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ dienthoai: '', diachi: '' });
  const [toast, setToast] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProfile = useCallback(async () => {
    try {
      const res = await API.get('/auth/me');
      setProfile(res.data);
      setForm({ dienthoai: res.data.dienthoai || '', diachi: res.data.diachi || '' });
    } catch (err) {
      showToast('Không thể tải thông tin cá nhân', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await API.put('/auth/profile', form);
      showToast('Cập nhật thông tin thành công');
      setEditing(false);
      fetchProfile();
    } catch (err) {
      showToast(err.response?.data?.message || 'Lỗi cập nhật', 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put('/auth/change-password', pwForm);
      localStorage.setItem('token', res.data.token);
      showToast('Đổi mật khẩu thành công');
      setShowPasswordModal(false);
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Lỗi đổi mật khẩu', 'error');
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '—';

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  if (!profile) return <div className="empty-state"><span className="material-symbols-outlined empty-icon">person_off</span><p>Không tìm thấy thông tin</p></div>;

  return (
    <div className="profile-page animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* Header Card */}
      <div className="profile-header-card">
        <div className="profile-avatar-section">
          <div className="profile-avatar-large">
            {profile.hinhanh ? (
              <img src={profile.hinhanh} alt={profile.hoten} />
            ) : (
              <span>{(profile.hoten || '?').charAt(0)}</span>
            )}
          </div>
          <div className="profile-header-info">
            <h1>{profile.hoten}</h1>
            <div className="profile-meta">
              <span className="profile-badge">
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>badge</span>
                NV{String(profile.manv).padStart(4, '0')}
              </span>
              <span className="profile-badge">
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>work</span>
                {profile.tencv || 'Chưa có chức vụ'}
              </span>
              <span className="profile-badge">
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>apartment</span>
                {profile.tenpb || 'Chưa phân phòng'}
              </span>
            </div>
          </div>
        </div>
        <div className="profile-header-actions">
          <button className="btn btn-secondary" onClick={() => setShowPasswordModal(true)}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>lock</span> Đổi mật khẩu
          </button>
          <button className="btn btn-primary" onClick={() => setEditing(!editing)}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{editing ? 'close' : 'edit'}</span>
            {editing ? 'Hủy sửa' : 'Chỉnh sửa'}
          </button>
        </div>
      </div>

      {/* Info Grid */}
      <div className="profile-grid">
        {/* Thông tin cá nhân */}
        <div className="profile-card">
          <div className="profile-card-header">
            <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--primary)' }}>person</span>
            <h3>Thông tin cá nhân</h3>
          </div>
          <div className="profile-card-body">
            <div className="info-row"><label>Họ tên</label><span>{profile.hoten}</span></div>
            <div className="info-row"><label>Giới tính</label><span>{profile.gioitinh || '—'}</span></div>
            <div className="info-row"><label>Ngày sinh</label><span>{formatDate(profile.ngaysinh)}</span></div>
            <div className="info-row"><label>CCCD</label><span className="info-mono">{profile.cccd || '—'}</span></div>
          </div>
        </div>

        {/* Thông tin liên hệ */}
        <div className="profile-card">
          <div className="profile-card-header">
            <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--secondary)' }}>contact_phone</span>
            <h3>Liên hệ</h3>
          </div>
          <div className="profile-card-body">
            {editing ? (
              <form onSubmit={handleSaveProfile}>
                <div className="form-group">
                  <label>Số điện thoại</label>
                  <input type="tel" value={form.dienthoai} onChange={e => setForm({ ...form, dienthoai: e.target.value })} placeholder="0912 345 678" />
                </div>
                <div className="form-group">
                  <label>Địa chỉ</label>
                  <textarea rows="3" value={form.diachi} onChange={e => setForm({ ...form, diachi: e.target.value })} placeholder="Số nhà, đường, phường/xã..." />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '12px' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Hủy</button>
                  <button type="submit" className="btn btn-primary">
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>save</span> Lưu
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="info-row"><label>Điện thoại</label><span>{profile.dienthoai || '—'}</span></div>
                <div className="info-row"><label>Địa chỉ</label><span>{profile.diachi || '—'}</span></div>
              </>
            )}
          </div>
        </div>

        {/* Thông tin công việc */}
        <div className="profile-card">
          <div className="profile-card-header">
            <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--tertiary-fixed)' }}>work</span>
            <h3>Công việc</h3>
          </div>
          <div className="profile-card-body">
            <div className="info-row"><label>Phòng ban</label><span>{profile.tenpb || '—'}</span></div>
            <div className="info-row"><label>Bộ phận</label><span>{profile.tenbp || '—'}</span></div>
            <div className="info-row"><label>Chức vụ</label><span>{profile.tencv || '—'}</span></div>
            <div className="info-row"><label>Ca làm việc</label><span>{profile.tenca || '—'}</span></div>
          </div>
        </div>

        {/* Tài khoản */}
        <div className="profile-card">
          <div className="profile-card-header">
            <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--error)' }}>shield_person</span>
            <h3>Tài khoản</h3>
          </div>
          <div className="profile-card-body">
            <div className="info-row"><label>Username</label><span className="info-mono">{user.username}</span></div>
            <div className="info-row"><label>Vai trò</label>
              <span className={`role-badge role-${user.role?.toLowerCase()}`}>
                {user.role === 'ADMIN' ? 'Quản trị viên' : user.role === 'MANAGER' ? 'Quản lý' : 'Nhân viên'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>lock</span> Đổi mật khẩu</h2>
              <button className="modal-close" onClick={() => setShowPasswordModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleChangePassword}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Mật khẩu hiện tại *</label>
                  <input type="password" value={pwForm.oldPassword} onChange={e => setPwForm({ ...pwForm, oldPassword: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Mật khẩu mới *</label>
                  <input type="password" value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} required minLength={6} />
                </div>
                <div className="form-group">
                  <label>Xác nhận mật khẩu mới *</label>
                  <input type="password" value={pwForm.confirmPassword} onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Xác nhận</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThongTinCaNhan;
