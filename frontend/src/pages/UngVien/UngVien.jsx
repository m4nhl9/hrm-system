import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axiosConfig';
import '../shared.css';

const TRANG_THAI = {
  MOI: { label: 'Mới', badge: 'badge-info' },
  DANG_XU_LY: { label: 'Đang xử lý', badge: 'badge-warning' },
  DA_NHAN_VIEC: { label: 'Đã nhận việc', badge: 'badge-success' },
  TU_CHOI: { label: 'Từ chối', badge: 'badge-danger' },
};

const UngVien = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [phongBans, setPhongBans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [form, setForm] = useState({
    hoten: '', ngaysinh: '', gioitinh: 'Nam', sodienthoai: '', email: '', diachi: '',
    cmnd: '', vitri_ungtuyen: '', phongban_dukien: '', luong_dukien: '', ngay_nhanviec: '', ghi_chu: '', trang_thai: 'MOI',
  });

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchData = useCallback(async () => {
    try {
      const [uvRes, pbRes] = await Promise.all([API.get('/ungvien'), API.get('/phongban')]);
      setData(uvRes.data);
      setPhongBans(pbRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const resetForm = () => setForm({ hoten: '', ngaysinh: '', gioitinh: 'Nam', sodienthoai: '', email: '', diachi: '', cmnd: '', vitri_ungtuyen: '', phongban_dukien: '', luong_dukien: '', ngay_nhanviec: '', ghi_chu: '', trang_thai: 'MOI' });

  const openCreate = () => { resetForm(); setEditingId(null); setShowModal(true); };
  const openEdit = (uv) => {
    setForm({
      hoten: uv.hoten || '', ngaysinh: uv.ngaysinh?.split('T')[0] || '', gioitinh: uv.gioitinh || 'Nam',
      sodienthoai: uv.sodienthoai || '', email: uv.email || '', diachi: uv.diachi || '',
      cmnd: uv.cmnd || '', vitri_ungtuyen: uv.vitri_ungtuyen || '', phongban_dukien: uv.phongban_dukien || '',
      luong_dukien: uv.luong_dukien || '', ngay_nhanviec: uv.ngay_nhanviec?.split('T')[0] || '',
      ghi_chu: uv.ghi_chu || '', trang_thai: uv.trang_thai || 'MOI',
    });
    setEditingId(uv.id);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.put(`/ungvien/${editingId}`, form);
        showToast('Cập nhật ứng viên thành công');
      } else {
        await API.post('/ungvien', form);
        showToast('Thêm ứng viên thành công');
      }
      setShowModal(false);
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Có lỗi xảy ra', 'error'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa ứng viên "${name}"?`)) return;
    try { await API.delete(`/ungvien/${id}`); showToast('Xóa thành công'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Không thể xóa', 'error'); }
  };

  const filtered = filterStatus ? data.filter(d => d.trang_thai === filterStatus) : data;
  const formatCurrency = (n) => n ? new Intl.NumberFormat('vi-VN').format(n) + ' ₫' : '—';

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-actions">
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '14px', color: 'var(--on-surface-variant)' }}>Tổng: <strong>{data.length}</strong></span>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--outline-variant)', fontSize: '13px', fontFamily: 'var(--font-main)' }}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(TRANG_THAI).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>person_add</span> Thêm ứng viên
        </button>
      </div>

      <div className="data-table-wrapper">
        <div className="table-container">
          <table className="data-table">
            <thead><tr>
              <th>Họ tên</th><th>Vị trí</th><th>SĐT</th><th>Email</th><th>Phòng ban</th><th>Lương dự kiến</th><th>Trạng thái</th><th>Giấy tờ</th><th>Thao tác</th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="9"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">person_search</span>Chưa có ứng viên</div></td></tr>
              ) : filtered.map(uv => (
                <tr key={uv.id}>
                  <td><strong>{uv.hoten}</strong><div style={{ fontSize: '11px', color: 'var(--outline)' }}>{uv.cmnd || ''}</div></td>
                  <td>{uv.vitri_ungtuyen || '—'}</td>
                  <td>{uv.sodienthoai || '—'}</td>
                  <td style={{ fontSize: '13px' }}>{uv.email || '—'}</td>
                  <td>{uv.ten_phongban || '—'}</td>
                  <td>{formatCurrency(uv.luong_dukien)}</td>
                  <td><span className={`badge ${TRANG_THAI[uv.trang_thai]?.badge || 'badge-neutral'}`}>{TRANG_THAI[uv.trang_thai]?.label || uv.trang_thai}</span></td>
                  <td>
                    <button className="btn btn-sm btn-secondary" onClick={() => navigate(`/giay-to/${uv.id}`)} title="Quản lý giấy tờ">
                      <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>description</span> {uv.so_giayto || 0}
                    </button>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon" onClick={() => openEdit(uv)} title="Sửa"><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>edit</span></button>
                      <button className="btn-icon" onClick={() => handleDelete(uv.id, uv.hoten)} title="Xóa" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span></button>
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
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>person_add</span>{editingId ? 'Sửa ứng viên' : 'Thêm ứng viên mới'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group"><label>Họ tên *</label><input type="text" value={form.hoten} onChange={e => setForm({ ...form, hoten: e.target.value })} required placeholder="Nguyễn Văn A" /></div>
                  <div className="form-group"><label>Giới tính</label>
                    <select value={form.gioitinh} onChange={e => setForm({ ...form, gioitinh: e.target.value })}>
                      <option value="Nam">Nam</option><option value="Nữ">Nữ</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Ngày sinh</label><input type="date" value={form.ngaysinh} onChange={e => setForm({ ...form, ngaysinh: e.target.value })} /></div>
                  <div className="form-group"><label>CMND/CCCD</label><input type="text" value={form.cmnd} onChange={e => setForm({ ...form, cmnd: e.target.value })} placeholder="012345678901" /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Số điện thoại</label><input type="tel" value={form.sodienthoai} onChange={e => setForm({ ...form, sodienthoai: e.target.value })} /></div>
                  <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                </div>
                <div className="form-group"><label>Địa chỉ</label><input type="text" value={form.diachi} onChange={e => setForm({ ...form, diachi: e.target.value })} /></div>
                <div className="form-row">
                  <div className="form-group"><label>Vị trí ứng tuyển *</label><input type="text" value={form.vitri_ungtuyen} onChange={e => setForm({ ...form, vitri_ungtuyen: e.target.value })} required placeholder="Nhân viên IT" /></div>
                  <div className="form-group"><label>Phòng ban dự kiến</label>
                    <select value={form.phongban_dukien} onChange={e => setForm({ ...form, phongban_dukien: e.target.value })}>
                      <option value="">— Chọn —</option>
                      {phongBans.map(pb => <option key={pb.idpb} value={pb.idpb}>{pb.tenpb}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Lương dự kiến (₫)</label><input type="number" value={form.luong_dukien} onChange={e => setForm({ ...form, luong_dukien: e.target.value })} /></div>
                  <div className="form-group"><label>Ngày nhận việc</label><input type="date" value={form.ngay_nhanviec} onChange={e => setForm({ ...form, ngay_nhanviec: e.target.value })} /></div>
                </div>
                {editingId && (
                  <div className="form-group"><label>Trạng thái</label>
                    <select value={form.trang_thai} onChange={e => setForm({ ...form, trang_thai: e.target.value })}>
                      {Object.entries(TRANG_THAI).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </div>
                )}
                <div className="form-group"><label>Ghi chú</label><textarea rows="2" value={form.ghi_chu} onChange={e => setForm({ ...form, ghi_chu: e.target.value })} style={{ resize: 'vertical' }} /></div>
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

export default UngVien;
