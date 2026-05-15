import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import SignaturePad from '../../components/SignaturePad/SignaturePad';
import '../../components/SignaturePad/SignaturePad.css';
import '../shared.css';

const STATUS_MAP = {
  NHAP: { label: 'Nháp', cls: 'nhap', icon: 'edit_note' },
  CHO_DUYET: { label: 'Chờ duyệt', cls: 'cho_duyet', icon: 'hourglass_top' },
  DA_DUYET: { label: 'Đã duyệt', cls: 'da_duyet', icon: 'check_circle' },
  TU_CHOI: { label: 'Từ chối', cls: 'tu_choi', icon: 'cancel' },
};

const KhenThuong = () => {
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [approveModal, setApproveModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ soquyetdinh: '', loai: 1, lydo: '', ngay: '', manv: '', sotien: '' });
  const [sigNguoiLap, setSigNguoiLap] = useState(null);
  const [sigNguoiDuyet, setSigNguoiDuyet] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchData = useCallback(async () => {
    try {
      const [ktRes, nvRes] = await Promise.all([API.get('/khen-thuong-ky-luat'), API.get('/nhanvien')]);
      setData(ktRes.data); setEmployees(nvRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => { setForm({ soquyetdinh: '', loai: 1, lydo: '', ngay: new Date().toISOString().split('T')[0], manv: '', sotien: '' }); setEditingId(null); setSigNguoiLap(null); setShowModal(true); };
  const openEdit = (kt) => {
    setForm({ soquyetdinh: kt.soquyetdinh || '', loai: kt.loai, lydo: kt.lydo || '', ngay: kt.ngay?.split('T')[0] || '', manv: kt.manv, sotien: kt.sotien || '' });
    setEditingId(kt.id); setSigNguoiLap(null); setShowModal(true);
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.put(`/khen-thuong-ky-luat/${editingId}`, form);
        showToast('Cập nhật thành công');
      } else {
        await API.post('/khen-thuong-ky-luat', { ...form, chuky_nguoilap: sigNguoiLap });
        showToast('Thêm thành công');
      }
      setShowModal(false); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleSendApproval = async (id) => {
    if (!window.confirm('Gửi duyệt?')) return;
    try { await API.put(`/khen-thuong-ky-luat/${id}/submit`); showToast('Đã gửi duyệt'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleApprove = async () => {
    if (!sigNguoiDuyet) return showToast('Vui lòng ký', 'error');
    try {
      await API.put(`/khen-thuong-ky-luat/${approveModal.id}/approve`, { chuky_nguoiduyet: sigNguoiDuyet });
      showToast('Đã duyệt'); setApproveModal(null); setSigNguoiDuyet(null); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Từ chối?')) return;
    try { await API.put(`/khen-thuong-ky-luat/${id}/reject`); showToast('Đã từ chối'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa?')) return;
    try { await API.delete(`/khen-thuong-ky-luat/${id}`); showToast('Đã xóa'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const getStatusBadge = (status) => {
    const s = STATUS_MAP[status] || STATUS_MAP.NHAP;
    return <span className={`workflow-status ${s.cls}`}><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{s.icon}</span>{s.label}</span>;
  };
  const canApprove = user.role === 'ADMIN' || user.role === 'MANAGER';
  const formatMoney = (v) => v ? Number(v).toLocaleString('vi-VN') + 'đ' : '—';

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
      <div className="page-actions"><div></div>
        <button className="btn btn-primary" onClick={openCreate}><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span> Thêm khen thưởng / kỷ luật</button>
      </div>

      <div className="data-table-wrapper"><div className="table-container">
        <table className="data-table">
          <thead><tr><th>Số QĐ</th><th>Nhân viên</th><th>Loại</th><th>Số tiền</th><th>Ngày</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan="7"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">emoji_events</span>Chưa có bản ghi</div></td></tr>
            ) : data.map(kt => (
              <tr key={kt.id}>
                <td><span className="badge badge-info">{kt.soquyetdinh || '—'}</span></td>
                <td><strong>{kt.hoten}</strong></td>
                <td>{kt.loai === 1 ? <span className="badge badge-success">Khen thưởng</span> : <span className="badge badge-danger">Kỷ luật</span>}</td>
                <td>{formatMoney(kt.sotien)}</td>
                <td>{kt.ngay ? new Date(kt.ngay).toLocaleDateString('vi-VN') : '—'}</td>
                <td>{getStatusBadge(kt.trang_thai)}</td>
                <td><div className="table-actions">
                  <button className="btn-icon" onClick={() => setViewItem(kt)} title="Xem"><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>visibility</span></button>
                  {kt.trang_thai === 'NHAP' && <>
                    <button className="btn-icon" onClick={() => openEdit(kt)} title="Sửa"><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>edit</span></button>
                    <button className="btn-icon" onClick={() => handleSendApproval(kt.id)} title="Gửi duyệt" style={{ color: 'var(--primary)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>send</span></button>
                    <button className="btn-icon" onClick={() => handleDelete(kt.id)} title="Xóa" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span></button>
                  </>}
                  {kt.trang_thai === 'CHO_DUYET' && canApprove && <>
                    <button className="btn-icon" onClick={() => { setApproveModal(kt); setSigNguoiDuyet(null); }} title="Duyệt" style={{ color: 'var(--success, #22c55e)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>approval</span></button>
                    <button className="btn-icon" onClick={() => handleReject(kt.id)} title="Từ chối" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>block</span></button>
                  </>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></div>

      {/* Modal tạo/sửa */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '620px' }}>
            <div className="modal-header"><h2>{editingId ? 'Sửa' : 'Thêm'} khen thưởng / kỷ luật</h2><button className="modal-close" onClick={() => setShowModal(false)}><span className="material-symbols-outlined">close</span></button></div>
            <form onSubmit={handleSubmitForm}><div className="modal-body">
              <div className="form-row">
                <div className="form-group"><label>Số QĐ</label><input type="text" value={form.soquyetdinh} onChange={e => setForm({ ...form, soquyetdinh: e.target.value })} placeholder="QD-KT-001" /></div>
                <div className="form-group"><label>Loại *</label>
                  <select value={form.loai} onChange={e => setForm({ ...form, loai: parseInt(e.target.value) })}>
                    <option value={1}>🏆 Khen thưởng</option><option value={2}>⚠️ Kỷ luật</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Nhân viên *</label>
                  <select value={form.manv} onChange={e => setForm({ ...form, manv: e.target.value })} required disabled={!!editingId}>
                    <option value="">-- Chọn --</option>
                    {employees.map(nv => <option key={nv.manv} value={nv.manv}>{nv.hoten}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Ngày</label><input type="date" value={form.ngay} onChange={e => setForm({ ...form, ngay: e.target.value })} /></div>
              </div>
              <div className="form-group"><label>Số tiền (VNĐ)</label><input type="number" value={form.sotien} onChange={e => setForm({ ...form, sotien: e.target.value })} placeholder="0" /></div>
              <div className="form-group"><label>Lý do</label><textarea rows="3" value={form.lydo} onChange={e => setForm({ ...form, lydo: e.target.value })} /></div>
              {!editingId && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
                  <SignaturePad label="Người lập" subLabel="Ký và ghi rõ họ tên" onSave={setSigNguoiLap} width={260} height={110} />
                </div>
              )}
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button><button type="submit" className="btn btn-primary">{editingId ? 'Cập nhật' : 'Thêm mới'}</button></div></form>
          </div>
        </div>
      )}

      {/* Modal duyệt */}
      {approveModal && (
        <div className="modal-overlay" onClick={() => setApproveModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header"><h2>Duyệt {approveModal.loai === 1 ? 'khen thưởng' : 'kỷ luật'}</h2><button className="modal-close" onClick={() => setApproveModal(null)}><span className="material-symbols-outlined">close</span></button></div>
            <div className="modal-body">
              <div className="document-preview" style={{ padding: '20px' }}>
                <div className="doc-title">QUYẾT ĐỊNH {approveModal.loai === 1 ? 'KHEN THƯỞNG' : 'KỶ LUẬT'}</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">Nhân viên:</span><span className="doc-info-value"><strong>{approveModal.hoten}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Số tiền:</span><span className="doc-info-value"><strong>{formatMoney(approveModal.sotien)}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Lý do:</span><span className="doc-info-value">{approveModal.lydo || '—'}</span></div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                <SignaturePad label="Trưởng phòng duyệt" subLabel="Ký xác nhận" onSave={setSigNguoiDuyet} width={300} height={140} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setApproveModal(null)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleApprove} disabled={!sigNguoiDuyet}>Duyệt</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem */}
      {viewItem && (
        <div className="modal-overlay" onClick={() => setViewItem(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="modal-header"><h2>Chi tiết {viewItem.soquyetdinh || `#${viewItem.id}`}</h2><button className="modal-close" onClick={() => setViewItem(null)}><span className="material-symbols-outlined">close</span></button></div>
            <div className="modal-body">
              <div className="document-preview">
                <div className="doc-header"><div className="doc-republic">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div><div className="doc-motto">Độc lập – Tự do – Hạnh phúc</div><div className="doc-line"></div></div>
                <div className="doc-title">QUYẾT ĐỊNH {viewItem.loai === 1 ? 'KHEN THƯỞNG' : 'KỶ LUẬT'}</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">Nhân viên:</span><span className="doc-info-value"><strong>{viewItem.hoten}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Số tiền:</span><span className="doc-info-value">{formatMoney(viewItem.sotien)}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Ngày:</span><span className="doc-info-value">{viewItem.ngay ? new Date(viewItem.ngay).toLocaleDateString('vi-VN') : '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Lý do:</span><span className="doc-info-value">{viewItem.lydo || '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Trạng thái:</span><span className="doc-info-value">{getStatusBadge(viewItem.trang_thai)}</span></div>
                </div>
                <div className="doc-signatures">
                  {viewItem.chuky_nguoilap && <div className="doc-sig-block"><SignaturePad label="Người lập" value={viewItem.chuky_nguoilap} readOnly width={180} height={90} /></div>}
                  {viewItem.chuky_nguoiduyet && <div className="doc-sig-block"><SignaturePad label="Người duyệt" value={viewItem.chuky_nguoiduyet} readOnly width={180} height={90} /></div>}
                </div>
              </div>
            </div>
            <div className="modal-footer"><button className="btn btn-secondary" onClick={() => setViewItem(null)}>Đóng</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KhenThuong;
