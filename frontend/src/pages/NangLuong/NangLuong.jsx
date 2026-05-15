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

const NangLuong = () => {
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [approveModal, setApproveModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ soqd: '', ngayky: '', ngaylenluong: '', manv: '', hesoluong_cu: '', hesoluong_moi: '', lydo: '' });
  const [sigNguoiLap, setSigNguoiLap] = useState(null);
  const [sigNguoiDuyet, setSigNguoiDuyet] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchData = useCallback(async () => {
    try {
      const [nlRes, nvRes] = await Promise.all([API.get('/nang-luong'), API.get('/nhanvien')]);
      setData(nlRes.data); setEmployees(nvRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSelectNV = (manv) => {
    const nv = employees.find(n => n.manv == manv);
    setForm({ ...form, manv, hesoluong_cu: nv?.hesoluong || '' });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/nang-luong', { ...form, chuky_nguoilap: sigNguoiLap });
      showToast('Tạo quyết định nâng lương thành công');
      setShowModal(false); setSigNguoiLap(null); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleSubmit = async (soqd) => {
    if (!window.confirm('Gửi duyệt?')) return;
    try { await API.put(`/nang-luong/${soqd}/submit`); showToast('Đã gửi duyệt'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleApprove = async () => {
    if (!sigNguoiDuyet) return showToast('Vui lòng ký xác nhận', 'error');
    try {
      await API.put(`/nang-luong/${approveModal.soqd}/approve`, { chuky_nguoiduyet: sigNguoiDuyet });
      showToast('Đã duyệt — Hệ số lương đã cập nhật');
      setApproveModal(null); setSigNguoiDuyet(null); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleReject = async (soqd) => {
    if (!window.confirm('Từ chối quyết định này?')) return;
    try { await API.put(`/nang-luong/${soqd}/reject`); showToast('Đã từ chối'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleDelete = async (soqd) => {
    if (!window.confirm(`Xóa "${soqd}"?`)) return;
    try { await API.delete(`/nang-luong/${soqd}`); showToast('Đã xóa'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const getStatusBadge = (status) => {
    const s = STATUS_MAP[status] || STATUS_MAP.NHAP;
    return <span className={`workflow-status ${s.cls}`}><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{s.icon}</span>{s.label}</span>;
  };
  const canApprove = user.role === 'ADMIN' || user.role === 'MANAGER';

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
      <div className="page-actions"><div></div>
        <button className="btn btn-primary" onClick={() => { setForm({ soqd: '', ngayky: new Date().toISOString().split('T')[0], ngaylenluong: '', manv: '', hesoluong_cu: '', hesoluong_moi: '', lydo: '' }); setSigNguoiLap(null); setShowModal(true); }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span> Tạo QĐ nâng lương
        </button>
      </div>

      <div className="data-table-wrapper"><div className="table-container">
        <table className="data-table">
          <thead><tr><th>Số QĐ</th><th>Nhân viên</th><th>Ngày ký</th><th>HS cũ</th><th>HS mới</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan="7"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">trending_up</span>Chưa có quyết định nâng lương</div></td></tr>
            ) : data.map(nl => (
              <tr key={nl.soqd}>
                <td><span className="badge badge-info">{nl.soqd}</span></td>
                <td><strong>{nl.hoten}</strong></td>
                <td>{nl.ngayky ? new Date(nl.ngayky).toLocaleDateString('vi-VN') : '—'}</td>
                <td>{nl.hesoluong_cu || '—'}</td>
                <td><span className="badge badge-success">{nl.hesoluong_moi}</span></td>
                <td>{getStatusBadge(nl.trang_thai)}</td>
                <td><div className="table-actions">
                  <button className="btn-icon" onClick={() => setViewItem(nl)} title="Xem"><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>visibility</span></button>
                  {nl.trang_thai === 'NHAP' && <button className="btn-icon" onClick={() => handleSubmit(nl.soqd)} title="Gửi duyệt" style={{ color: 'var(--primary)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>send</span></button>}
                  {nl.trang_thai === 'CHO_DUYET' && canApprove && <>
                    <button className="btn-icon" onClick={() => { setApproveModal(nl); setSigNguoiDuyet(null); }} title="Duyệt" style={{ color: 'var(--success, #22c55e)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>approval</span></button>
                    <button className="btn-icon" onClick={() => handleReject(nl.soqd)} title="Từ chối" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>block</span></button>
                  </>}
                  {nl.trang_thai === 'NHAP' && <button className="btn-icon" onClick={() => handleDelete(nl.soqd)} title="Xóa" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span></button>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></div>

      {/* Modal tạo */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="modal-header"><h2>Tạo quyết định nâng lương</h2><button className="modal-close" onClick={() => setShowModal(false)}><span className="material-symbols-outlined">close</span></button></div>
            <form onSubmit={handleCreate}><div className="modal-body">
              <div className="form-row">
                <div className="form-group"><label>Số QĐ *</label><input type="text" value={form.soqd} onChange={e => setForm({ ...form, soqd: e.target.value })} required placeholder="QD-NL-001" /></div>
                <div className="form-group"><label>Nhân viên *</label>
                  <select value={form.manv} onChange={e => handleSelectNV(e.target.value)} required><option value="">-- Chọn --</option>{employees.map(nv => <option key={nv.manv} value={nv.manv}>{nv.hoten}</option>)}</select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Ngày ký</label><input type="date" value={form.ngayky} onChange={e => setForm({ ...form, ngayky: e.target.value })} /></div>
                <div className="form-group"><label>Ngày lên lương *</label><input type="date" value={form.ngaylenluong} onChange={e => setForm({ ...form, ngaylenluong: e.target.value })} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Hệ số cũ</label><input type="number" step="0.01" value={form.hesoluong_cu} readOnly style={{ background: '#f5f5f5' }} /></div>
                <div className="form-group"><label>Hệ số mới *</label><input type="number" step="0.01" value={form.hesoluong_moi} onChange={e => setForm({ ...form, hesoluong_moi: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label>Lý do</label><textarea rows="2" value={form.lydo} onChange={e => setForm({ ...form, lydo: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
                <SignaturePad label="Người lập" subLabel="Ký và ghi rõ họ tên" onSave={setSigNguoiLap} width={260} height={110} />
              </div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button><button type="submit" className="btn btn-primary">Tạo QĐ</button></div></form>
          </div>
        </div>
      )}

      {/* Modal duyệt */}
      {approveModal && (
        <div className="modal-overlay" onClick={() => setApproveModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header"><h2>Duyệt nâng lương</h2><button className="modal-close" onClick={() => setApproveModal(null)}><span className="material-symbols-outlined">close</span></button></div>
            <div className="modal-body">
              <div className="document-preview" style={{ padding: '20px' }}>
                <div className="doc-title">QUYẾT ĐỊNH NÂNG LƯƠNG</div>
                <div className="doc-date">Số: {approveModal.soqd}</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">Nhân viên:</span><span className="doc-info-value">{approveModal.hoten}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Hệ số cũ:</span><span className="doc-info-value">{approveModal.hesoluong_cu}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Hệ số mới:</span><span className="doc-info-value"><strong>{approveModal.hesoluong_moi}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Ngày lên lương:</span><span className="doc-info-value">{approveModal.ngaylenluong ? new Date(approveModal.ngaylenluong).toLocaleDateString('vi-VN') : '—'}</span></div>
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
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header"><h2>Chi tiết {viewItem.soqd}</h2><button className="modal-close" onClick={() => setViewItem(null)}><span className="material-symbols-outlined">close</span></button></div>
            <div className="modal-body">
              <div className="document-preview">
                <div className="doc-header"><div className="doc-republic">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div><div className="doc-motto">Độc lập – Tự do – Hạnh phúc</div><div className="doc-line"></div></div>
                <div className="doc-title">QUYẾT ĐỊNH NÂNG LƯƠNG</div>
                <div className="doc-date">Số: {viewItem.soqd}</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">Nhân viên:</span><span className="doc-info-value"><strong>{viewItem.hoten}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Hệ số cũ → mới:</span><span className="doc-info-value">{viewItem.hesoluong_cu} → <strong>{viewItem.hesoluong_moi}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Ngày lên lương:</span><span className="doc-info-value">{viewItem.ngaylenluong ? new Date(viewItem.ngaylenluong).toLocaleDateString('vi-VN') : '—'}</span></div>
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

export default NangLuong;
