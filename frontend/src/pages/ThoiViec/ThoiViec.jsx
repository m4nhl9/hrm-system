import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import SignaturePad from '../../components/SignaturePad/SignaturePad';
import '../../components/SignaturePad/SignaturePad.css';
import '../shared.css';

const STATUS_MAP = {
  NHAP: { label: 'Nháp', cls: 'nhap', icon: 'edit_note' },
  CHO_DUYET: { label: 'Chờ duyệt', cls: 'cho_duyet', icon: 'hourglass_top' },
  DA_DUYET: { label: 'Đã duyệt', cls: 'da_duyet', icon: 'check_circle' },
  HOAN_THANH: { label: 'Hoàn thành', cls: 'hoan_thanh', icon: 'task_alt' },
  TU_CHOI: { label: 'Từ chối', cls: 'tu_choi', icon: 'cancel' },
};

const ThoiViec = () => {
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [approveModal, setApproveModal] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ soqd: '', ngaynopdon: '', ngaynghi: '', manv: '', lydo: '', ghichu: '' });
  const [sigNguoiLap, setSigNguoiLap] = useState(null);
  const [sigNguoiDuyet, setSigNguoiDuyet] = useState(null);
  const [sigNhanVien, setSigNhanVien] = useState(null);
  const [sigLamChung, setSigLamChung] = useState(null);
  const [banGiao, setBanGiao] = useState('');
  const [taiSan, setTaiSan] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };
  const fetchData = useCallback(async () => {
    try {
      const [tvRes, nvRes] = await Promise.all([API.get('/thoi-viec'), API.get('/nhanvien')]);
      setData(tvRes.data); setEmployees(nvRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/thoi-viec', { ...form, chuky_nguoilap: sigNguoiLap });
      showToast('Tạo quyết định thôi việc thành công');
      setShowModal(false); setSigNguoiLap(null); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleSubmit = async (soqd) => {
    if (!window.confirm('Gửi duyệt?')) return;
    try { await API.put(`/thoi-viec/${soqd}/submit`); showToast('Đã gửi duyệt'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleApprove = async () => {
    if (!sigNguoiDuyet) return showToast('Vui lòng ký', 'error');
    try {
      await API.put(`/thoi-viec/${approveModal.soqd}/approve`, { chuky_nguoiduyet: sigNguoiDuyet });
      showToast('Đã duyệt'); setApproveModal(null); setSigNguoiDuyet(null); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleConfirm = async () => {
    if (!sigNhanVien || !sigLamChung) return showToast('Cần đủ chữ ký bên giao và bên làm chứng', 'error');
    try {
      await API.put(`/thoi-viec/${confirmModal.soqd}/confirm`, {
        chuky_nhanvien: sigNhanVien, chuky_lamchung: sigLamChung,
        noidung_bangiao: banGiao, taisan_bangiao: taiSan
      });
      showToast('Hoàn tất — Nhân viên đã được đánh dấu nghỉ việc');
      setConfirmModal(null); setSigNhanVien(null); setSigLamChung(null); setBanGiao(''); setTaiSan(''); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleReject = async (soqd) => {
    if (!window.confirm('Từ chối?')) return;
    try { await API.put(`/thoi-viec/${soqd}/reject`); showToast('Đã từ chối'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleDelete = async (soqd) => {
    if (!window.confirm(`Xóa "${soqd}"?`)) return;
    try { await API.delete(`/thoi-viec/${soqd}`); showToast('Đã xóa'); fetchData(); }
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
        <button className="btn btn-primary" onClick={() => { setForm({ soqd: '', ngaynopdon: new Date().toISOString().split('T')[0], ngaynghi: '', manv: '', lydo: '', ghichu: '' }); setSigNguoiLap(null); setShowModal(true); }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span> Tạo QĐ thôi việc
        </button>
      </div>

      <div className="data-table-wrapper"><div className="table-container">
        <table className="data-table">
          <thead><tr><th>Số QĐ</th><th>Nhân viên</th><th>Phòng ban</th><th>Ngày nộp</th><th>Ngày nghỉ</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan="7"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">description</span>Chưa có QĐ thôi việc</div></td></tr>
            ) : data.map(tv => (
              <tr key={tv.soqd}>
                <td><span className="badge badge-info">{tv.soqd}</span></td>
                <td><strong>{tv.hoten}</strong></td>
                <td>{tv.tenpb || '—'}</td>
                <td>{tv.ngaynopdon ? new Date(tv.ngaynopdon).toLocaleDateString('vi-VN') : '—'}</td>
                <td>{tv.ngaynghi ? new Date(tv.ngaynghi).toLocaleDateString('vi-VN') : '—'}</td>
                <td>{getStatusBadge(tv.trang_thai)}</td>
                <td><div className="table-actions">
                  <button className="btn-icon" onClick={() => setViewItem(tv)} title="Xem"><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>visibility</span></button>
                  {tv.trang_thai === 'NHAP' && <button className="btn-icon" onClick={() => handleSubmit(tv.soqd)} title="Gửi duyệt" style={{ color: 'var(--primary)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>send</span></button>}
                  {tv.trang_thai === 'CHO_DUYET' && canApprove && <>
                    <button className="btn-icon" onClick={() => { setApproveModal(tv); setSigNguoiDuyet(null); }} title="Duyệt" style={{ color: 'var(--success, #22c55e)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>approval</span></button>
                    <button className="btn-icon" onClick={() => handleReject(tv.soqd)} title="Từ chối" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>block</span></button>
                  </>}
                  {tv.trang_thai === 'DA_DUYET' && <button className="btn-icon" onClick={() => { setConfirmModal(tv); setSigNhanVien(null); setSigLamChung(null); setBanGiao(''); setTaiSan(''); }} title="Bàn giao & Xác nhận" style={{ color: 'var(--primary)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>how_to_reg</span></button>}
                  {tv.trang_thai === 'NHAP' && <button className="btn-icon" onClick={() => handleDelete(tv.soqd)} title="Xóa" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span></button>}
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
            <div className="modal-header"><h2>Tạo quyết định thôi việc</h2><button className="modal-close" onClick={() => setShowModal(false)}><span className="material-symbols-outlined">close</span></button></div>
            <form onSubmit={handleCreate}><div className="modal-body">
              <div className="form-row">
                <div className="form-group"><label>Số QĐ *</label><input type="text" value={form.soqd} onChange={e => setForm({ ...form, soqd: e.target.value })} required placeholder="QD-TV-001" /></div>
                <div className="form-group"><label>Nhân viên *</label>
                  <select value={form.manv} onChange={e => setForm({ ...form, manv: e.target.value })} required>
                    <option value="">-- Chọn --</option>
                    {employees.filter(nv => !nv.dathoiviec).map(nv => <option key={nv.manv} value={nv.manv}>{nv.hoten}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Ngày nộp đơn</label><input type="date" value={form.ngaynopdon} onChange={e => setForm({ ...form, ngaynopdon: e.target.value })} /></div>
                <div className="form-group"><label>Ngày nghỉ *</label><input type="date" value={form.ngaynghi} onChange={e => setForm({ ...form, ngaynghi: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label>Lý do</label><textarea rows="2" value={form.lydo} onChange={e => setForm({ ...form, lydo: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
                <SignaturePad label="Người lập phiếu" subLabel="Ký và ghi rõ họ tên" onSave={setSigNguoiLap} width={260} height={110} />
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
            <div className="modal-header"><h2>Duyệt thôi việc</h2><button className="modal-close" onClick={() => setApproveModal(null)}><span className="material-symbols-outlined">close</span></button></div>
            <div className="modal-body">
              <div className="document-preview" style={{ padding: '20px' }}>
                <div className="doc-title">QUYẾT ĐỊNH THÔI VIỆC</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">Nhân viên:</span><span className="doc-info-value"><strong>{approveModal.hoten}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Ngày nộp đơn:</span><span className="doc-info-value">{approveModal.ngaynopdon ? new Date(approveModal.ngaynopdon).toLocaleDateString('vi-VN') : '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Ngày nghỉ:</span><span className="doc-info-value"><strong>{approveModal.ngaynghi ? new Date(approveModal.ngaynghi).toLocaleDateString('vi-VN') : '—'}</strong></span></div>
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

      {/* Modal bàn giao (3 chữ ký) */}
      {confirmModal && (
        <div className="modal-overlay" onClick={() => setConfirmModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div className="modal-header"><h2>Biên bản bàn giao công việc</h2><button className="modal-close" onClick={() => setConfirmModal(null)}><span className="material-symbols-outlined">close</span></button></div>
            <div className="modal-body">
              <div className="document-preview" style={{ padding: '20px' }}>
                <div className="doc-header">
                  <div className="doc-republic">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                  <div className="doc-motto">Độc lập – Tự do – Hạnh phúc</div>
                  <div className="doc-line"></div>
                </div>
                <div className="doc-title">BIÊN BẢN BÀN GIAO CÔNG VIỆC</div>
                <div className="doc-date">(Kèm theo QĐ Thôi việc số: {confirmModal.soqd})</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">I. Bên giao:</span><span className="doc-info-value"><strong>{confirmModal.hoten}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Phòng ban:</span><span className="doc-info-value">{confirmModal.tenpb || '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Ngày nghỉ việc:</span><span className="doc-info-value">{confirmModal.ngaynghi ? new Date(confirmModal.ngaynghi).toLocaleDateString('vi-VN') : '—'}</span></div>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '16px' }}>
                <label><strong>A. Bàn giao công việc</strong></label>
                <textarea rows="4" value={banGiao} onChange={e => setBanGiao(e.target.value)}
                  placeholder="1. Nội dung công việc đang thực hiện...&#10;2. Người nhận bàn giao...&#10;3. Tiến độ hiện tại..." />
              </div>
              <div className="form-group">
                <label><strong>B. Bàn giao tài liệu, tài sản</strong></label>
                <textarea rows="3" value={taiSan} onChange={e => setTaiSan(e.target.value)}
                  placeholder="1. Máy tính xách tay...&#10;2. Thẻ nhân viên...&#10;3. Tài liệu dự án..." />
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '20px', flexWrap: 'wrap' }}>
                <SignaturePad label="Bên giao (NV)" subLabel="Ký và ghi rõ họ tên" onSave={setSigNhanVien} width={220} height={110} />
                {confirmModal.chuky_nguoiduyet && (
                  <SignaturePad label="Bên nhận (TP)" subLabel="Đã duyệt" value={confirmModal.chuky_nguoiduyet} readOnly width={220} height={110} />
                )}
                <SignaturePad label="Bên làm chứng" subLabel="Ký và ghi rõ họ tên" onSave={setSigLamChung} width={220} height={110} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirmModal(null)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleConfirm} disabled={!sigNhanVien || !sigLamChung}>Hoàn tất bàn giao</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem */}
      {viewItem && (
        <div className="modal-overlay" onClick={() => setViewItem(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div className="modal-header"><h2>Chi tiết {viewItem.soqd}</h2><button className="modal-close" onClick={() => setViewItem(null)}><span className="material-symbols-outlined">close</span></button></div>
            <div className="modal-body">
              <div className="document-preview">
                <div className="doc-header"><div className="doc-republic">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div><div className="doc-motto">Độc lập – Tự do – Hạnh phúc</div><div className="doc-line"></div></div>
                <div className="doc-title">QUYẾT ĐỊNH THÔI VIỆC & BIÊN BẢN BÀN GIAO</div>
                <div className="doc-date">Số: {viewItem.soqd}</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">Nhân viên:</span><span className="doc-info-value"><strong>{viewItem.hoten}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Phòng ban:</span><span className="doc-info-value">{viewItem.tenpb || '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Ngày nghỉ:</span><span className="doc-info-value">{viewItem.ngaynghi ? new Date(viewItem.ngaynghi).toLocaleDateString('vi-VN') : '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Lý do:</span><span className="doc-info-value">{viewItem.lydo || '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Trạng thái:</span><span className="doc-info-value">{getStatusBadge(viewItem.trang_thai)}</span></div>
                  {viewItem.noidung_bangiao && <div className="doc-info-row"><span className="doc-info-label">Bàn giao CV:</span><span className="doc-info-value" style={{ whiteSpace: 'pre-wrap' }}>{viewItem.noidung_bangiao}</span></div>}
                  {viewItem.taisan_bangiao && <div className="doc-info-row"><span className="doc-info-label">Bàn giao TS:</span><span className="doc-info-value" style={{ whiteSpace: 'pre-wrap' }}>{viewItem.taisan_bangiao}</span></div>}
                </div>
                <div className="doc-signatures">
                  {viewItem.chuky_nguoilap && <div className="doc-sig-block"><SignaturePad label="Người lập" value={viewItem.chuky_nguoilap} readOnly width={160} height={80} /></div>}
                  {viewItem.chuky_nguoiduyet && <div className="doc-sig-block"><SignaturePad label="Trưởng phòng" value={viewItem.chuky_nguoiduyet} readOnly width={160} height={80} /></div>}
                  {viewItem.chuky_nhanvien && <div className="doc-sig-block"><SignaturePad label="Bên giao" value={viewItem.chuky_nhanvien} readOnly width={160} height={80} /></div>}
                  {viewItem.chuky_lamchung && <div className="doc-sig-block"><SignaturePad label="Làm chứng" value={viewItem.chuky_lamchung} readOnly width={160} height={80} /></div>}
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

export default ThoiViec;
