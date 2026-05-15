import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const ROLE_OPTIONS = [
  { value: '', label: '— Không gán —' },
  { value: 'ADMIN', label: 'Quản trị viên (ADMIN)' },
  { value: 'MANAGER', label: 'Quản lý (MANAGER)' },
  { value: 'EMPLOYEE', label: 'Nhân viên (EMPLOYEE)' },
];

const ChucVu = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ tencv: '', default_role: '' });
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const res = await API.get('/chucvu');
      setData(res.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setForm({ tencv: '', default_role: '' }); setEditingId(null); setShowModal(true); };
  const openEdit = (item) => { setForm({ tencv: item.tencv, default_role: item.default_role || '' }); setEditingId(item.idcv); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.put(`/chucvu/${editingId}`, form);
        showToast('Cập nhật chức vụ thành công');
      } else {
        await API.post('/chucvu', form);
        showToast('Thêm chức vụ thành công');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa chức vụ "${name}"?`)) return;
    try {
      await API.delete(`/chucvu/${id}`);
      showToast('Xóa thành công');
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Không thể xóa', 'error');
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN': return <span className="badge badge-error">Quản trị viên</span>;
      case 'MANAGER': return <span className="badge badge-warning">Quản lý</span>;
      case 'EMPLOYEE': return <span className="badge badge-success">Nhân viên</span>;
      default: return <span style={{ color: 'var(--outline)', fontSize: '13px' }}>—</span>;
    }
  };

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-actions">
        <div style={{ fontSize: '14px', color: 'var(--on-surface-variant)' }}>
          Tổng: <strong>{data.length}</strong> chức vụ
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="btn-add-chucvu">
          <span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span> Thêm chức vụ
        </button>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã CV</th>
              <th>Tên chức vụ</th>
              <th>Vai trò mặc định</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan="4"><div className="table-empty">
                <span className="material-symbols-outlined table-empty-icon">work</span>Chưa có chức vụ
              </div></td></tr>
            ) : data.map(item => (
              <tr key={item.idcv}>
                <td><span className="badge badge-info">CV{String(item.idcv).padStart(3, '0')}</span></td>
                <td><strong>{item.tencv}</strong></td>
                <td>{getRoleBadge(item.default_role)}</td>
                <td>
                  <div className="table-actions">
                    <button className="btn-icon" onClick={() => openEdit(item)} title="Chỉnh sửa">
                      <span className="material-symbols-outlined" style={{fontSize:'20px'}}>edit</span>
                    </button>
                    <button className="btn-icon" onClick={() => handleDelete(item.idcv, item.tencv)} title="Xóa" style={{color:'var(--error)'}}>
                      <span className="material-symbols-outlined" style={{fontSize:'20px'}}>delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>work</span>
                {editingId ? 'Sửa chức vụ' : 'Thêm chức vụ'}
              </h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Tên chức vụ *</label>
                  <input type="text" value={form.tencv} onChange={e => setForm({ ...form, tencv: e.target.value })} required id="input-tencv" placeholder="VD: Trưởng phòng, Nhân viên..." />
                </div>
                <div className="form-group">
                  <label>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px', verticalAlign: 'middle', marginRight: '4px', color: 'var(--primary)' }}>shield_person</span>
                    Vai trò hệ thống mặc định
                  </label>
                  <select value={form.default_role} onChange={e => setForm({ ...form, default_role: e.target.value })}>
                    {ROLE_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <small style={{ color: 'var(--on-surface-variant)', fontSize: '11px', marginTop: '4px', display: 'block' }}>
                    Vai trò sẽ tự gán khi thêm nhân viên với chức vụ này
                  </small>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Cập nhật' : 'Thêm mới'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChucVu;
