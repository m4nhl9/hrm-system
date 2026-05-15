import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const PhongBan = () => {
  const [data, setData] = useState([]);
  const [allNhanVien, setAllNhanVien] = useState([]);
  const [deptNhanVien, setDeptNhanVien] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ tenpb: '', id_truongphong: '', id_phophong: '' });
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const res = await API.get('/phongban');
      setData(res.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  const fetchAllNhanVien = async () => {
    try {
      const res = await API.get('/nhanvien');
      setAllNhanVien(res.data);
    } catch { /* ignore */ }
  };

  const fetchDeptNhanVien = async (idpb) => {
    try {
      const res = await API.get(`/phongban/${idpb}/nhanvien`);
      setDeptNhanVien(res.data);
    } catch { setDeptNhanVien([]); }
  };

  useEffect(() => { fetchData(); fetchAllNhanVien(); }, [fetchData]);

  const openCreate = () => {
    setForm({ tenpb: '', id_truongphong: '', id_phophong: '' });
    setEditingId(null);
    setDeptNhanVien(allNhanVien);
    setShowModal(true);
  };

  const openEdit = async (item) => {
    setForm({
      tenpb: item.tenpb,
      id_truongphong: item.id_truongphong || '',
      id_phophong: item.id_phophong || '',
    });
    setEditingId(item.idpb);
    await fetchDeptNhanVien(item.idpb);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        tenpb: form.tenpb,
        id_truongphong: form.id_truongphong || null,
        id_phophong: form.id_phophong || null,
      };
      if (editingId) {
        await API.put(`/phongban/${editingId}`, payload);
        showToast('Cập nhật phòng ban thành công');
      } else {
        await API.post('/phongban', payload);
        showToast('Thêm phòng ban thành công');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa phòng ban "${name}"?`)) return;
    try {
      await API.delete(`/phongban/${id}`);
      showToast('Xóa thành công');
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Không thể xóa', 'error');
    }
  };

  // Nhân viên dùng cho dropdown — nếu đang sửa thì dùng nhân viên trong phòng, nếu tạo mới thì dùng tất cả
  const employeeOptions = editingId ? deptNhanVien : allNhanVien;

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-actions">
        <div style={{ fontSize: '14px', color: 'var(--on-surface-variant)' }}>
          Tổng: <strong>{data.length}</strong> phòng ban
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="btn-add-phongban">
          <span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span> Thêm phòng ban
        </button>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã PB</th>
              <th>Tên phòng ban</th>
              <th>Trưởng phòng</th>
              <th>Phó phòng</th>
              <th>Số NV</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan="6"><div className="table-empty">
                <span className="material-symbols-outlined table-empty-icon">apartment</span>Chưa có phòng ban
              </div></td></tr>
            ) : data.map(item => (
              <tr key={item.idpb}>
                <td><span className="badge badge-info">PB{String(item.idpb).padStart(3, '0')}</span></td>
                <td><strong>{item.tenpb}</strong></td>
                <td>
                  {item.ten_truongphong ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: 'var(--primary)' }}>person</span>
                      {item.ten_truongphong}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--outline)', fontSize: '13px' }}>Chưa chỉ định</span>
                  )}
                </td>
                <td>
                  {item.ten_phophong ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: 'var(--secondary)' }}>person</span>
                      {item.ten_phophong}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--outline)', fontSize: '13px' }}>—</span>
                  )}
                </td>
                <td>
                  <span className="badge badge-success">{item.so_nhanvien || 0} người</span>
                </td>
                <td>
                  <div className="table-actions">
                    <button className="btn-icon" onClick={() => openEdit(item)} title="Chỉnh sửa">
                      <span className="material-symbols-outlined" style={{fontSize:'20px'}}>edit</span>
                    </button>
                    <button className="btn-icon" onClick={() => handleDelete(item.idpb, item.tenpb)} title="Xóa" style={{color:'var(--error)'}}>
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
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h2>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>apartment</span>
                {editingId ? 'Sửa phòng ban' : 'Thêm phòng ban'}
              </h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Tên phòng ban *</label>
                  <input type="text" value={form.tenpb} onChange={e => setForm({ ...form, tenpb: e.target.value })} required id="input-tenpb" placeholder="VD: Phòng Kỹ thuật" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', verticalAlign: 'middle', marginRight: '4px', color: 'var(--primary)' }}>star</span>
                      Trưởng phòng
                    </label>
                    <select value={form.id_truongphong} onChange={e => setForm({ ...form, id_truongphong: e.target.value })}>
                      <option value="">— Chưa chỉ định —</option>
                      {employeeOptions.map(nv => (
                        <option key={nv.manv} value={nv.manv}>
                          NV{String(nv.manv).padStart(4, '0')} — {nv.hoten}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', verticalAlign: 'middle', marginRight: '4px', color: 'var(--secondary)' }}>person</span>
                      Phó phòng
                    </label>
                    <select value={form.id_phophong} onChange={e => setForm({ ...form, id_phophong: e.target.value })}>
                      <option value="">— Chưa chỉ định —</option>
                      {employeeOptions.filter(nv => String(nv.manv) !== String(form.id_truongphong)).map(nv => (
                        <option key={nv.manv} value={nv.manv}>
                          NV{String(nv.manv).padStart(4, '0')} — {nv.hoten}
                        </option>
                      ))}
                    </select>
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

export default PhongBan;
