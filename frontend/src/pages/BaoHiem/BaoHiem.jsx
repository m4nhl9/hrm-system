import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const BaoHiem = () => {
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ sobh: '', ngaycap: '', noicap: '', manv: '' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const [bhRes, nvRes] = await Promise.all([API.get('/baohiem'), API.get('/nhanvien')]);
      setData(bhRes.data);
      setEmployees(nvRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setForm({ sobh: '', ngaycap: '', noicap: '', manv: '' }); setEditingId(null); setShowModal(true); };
  const openEdit = (bh) => {
    setForm({ sobh: bh.sobh, ngaycap: bh.ngaycap?.split('T')[0] || '', noicap: bh.noicap || '', manv: bh.manv });
    setEditingId(bh.idbh);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.put(`/baohiem/${editingId}`, form);
        showToast('Cập nhật bảo hiểm thành công');
      } else {
        await API.post('/baohiem', form);
        showToast('Thêm bảo hiểm thành công');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa bảo hiểm này?')) return;
    try {
      await API.delete(`/baohiem/${id}`);
      showToast('Xóa thành công');
      fetchData();
    } catch { showToast('Lỗi xóa', 'error'); }
  };

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
      <div className="page-actions">
        <div></div>
        <button className="btn btn-primary" onClick={openCreate}><span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span> Thêm bảo hiểm</button>
      </div>
      <div className="data-table-wrapper">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Số BH</th><th>Nhân viên</th><th>Ngày cấp</th><th>Nơi cấp</th><th>Thao tác</th></tr></thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan="5"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">shield</span>Chưa có bảo hiểm</div></td></tr>
              ) : data.map(bh => (
                <tr key={bh.idbh}>
                  <td><span className="badge badge-info">{bh.sobh}</span></td>
                  <td><strong>{bh.hoten}</strong></td>
                  <td>{bh.ngaycap ? new Date(bh.ngaycap).toLocaleDateString('vi-VN') : '—'}</td>
                  <td>{bh.noicap || '—'}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon" onClick={() => openEdit(bh)} title="Chỉnh sửa"><span className="material-symbols-outlined" style={{fontSize:'20px'}}>edit</span></button>
                      <button className="btn-icon" onClick={() => handleDelete(bh.idbh)} title="Xóa" style={{color:'var(--error)'}}><span className="material-symbols-outlined" style={{fontSize:'20px'}}>delete</span></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Sửa bảo hiểm' : 'Thêm bảo hiểm'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Số bảo hiểm *</label>
                    <input type="text" value={form.sobh} onChange={e => setForm({ ...form, sobh: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Nhân viên *</label>
                    <select value={form.manv} onChange={e => setForm({ ...form, manv: e.target.value })} required disabled={!!editingId}>
                      <option value="">-- Chọn --</option>
                      {employees.map(nv => <option key={nv.manv} value={nv.manv}>{nv.hoten}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Ngày cấp</label>
                    <input type="date" value={form.ngaycap} onChange={e => setForm({ ...form, ngaycap: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Nơi cấp</label>
                    <input type="text" value={form.noicap} onChange={e => setForm({ ...form, noicap: e.target.value })} />
                  </div>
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

export default BaoHiem;
