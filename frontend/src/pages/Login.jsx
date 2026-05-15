import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosConfig';
import './Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // State đổi mật khẩu lần đầu
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  React.useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/dashboard');
    }
  }, [navigate]);

  if (localStorage.getItem('token')) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await API.post('/auth/login', { username, password });

      if (response.data.token) {
        // Kiểm tra first login
        if (response.data.user.isFirstLogin) {
          setTempToken(response.data.token);
          setShowChangePassword(true);
          setOldPw(password);
          setLoading(false);
          return;
        }

        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        // RBAC: Redirect theo role
        const role = response.data.user.role;
        if (role === 'ADMIN' || role === 'MANAGER') {
          navigate('/dashboard');
        } else {
          navigate('/cham-cong-cua-toi');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPw !== confirmPw) {
      setError('Mật khẩu mới và xác nhận không khớp');
      return;
    }
    if (newPw.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setLoading(true);
    try {
      const res = await API.put('/auth/change-password',
        { oldPassword: oldPw, newPassword: newPw, confirmPassword: confirmPw },
        { headers: { Authorization: `Bearer ${tempToken}` } }
      );

      // Lưu token mới và chuyển hướng
      localStorage.setItem('token', res.data.token);
      const user = JSON.parse(atob(res.data.token.split('.')[1]));
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi đổi mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">
            <span className="material-symbols-outlined">corporate_fare</span>
          </div>
          <h1>HRM Corporate</h1>
          <p>{showChangePassword ? 'Đổi mật khẩu lần đầu' : 'Hệ thống Quản lý Nhân sự'}</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {!showChangePassword ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="username">Tên đăng nhập</label>
              <input type="text" id="username" placeholder="Nhập tên đăng nhập"
                value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="password">Mật khẩu</label>
              <input type="password" id="password" placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="login-button" disabled={loading} id="btn-login">
              {loading ? <div className="loader"></div> : 'Đăng nhập'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleChangePassword}>
            <div style={{ background: 'var(--tertiary-fixed)', border: '1px solid var(--tertiary-fixed-dim)', borderRadius: 'var(--radius-md)', padding: '12px', marginBottom: '16px', fontSize: '14px', color: 'var(--on-tertiary-fixed)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', verticalAlign: 'middle', marginRight: '6px' }}>warning</span>
              Đây là lần đăng nhập đầu tiên. Bạn cần đổi mật khẩu để tiếp tục.
            </div>
            <div className="form-group">
              <label>Mật khẩu cũ (CCCD)</label>
              <input type="password" value={oldPw} onChange={e => setOldPw(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Mật khẩu mới (ít nhất 6 ký tự)</label>
              <input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} required minLength={6} />
            </div>
            <div className="form-group">
              <label>Nhập lại mật khẩu mới</label>
              <input type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} required />
            </div>
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? <div className="loader"></div> : 'Đổi mật khẩu & Đăng nhập'}
            </button>
          </form>
        )}

        <div className="footer-links">
          <p>Quên mật khẩu? <a href="#">Liên hệ Admin</a></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
