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

const DieuChuyen = () => {
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [phongbans, setPhongbans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewItem, setViewItem] = useState(null);       // Xem chi tiết + ký
  const [approveModal, setApproveModal] = useState(null); // Modal duyệt
  const [confirmModal, setConfirmModal] = useState(null); // Modal NV xác nhận
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ soqd: '', ngay: '', manv: '', idpb_cu: '', idpb_moi: '', lydo: '', ghichu: '' });
  const [sigNguoiLap, setSigNguoiLap] = useState(null);
  const [sigNguoiDuyet, setSigNguoiDuyet] = useState(null);
  const [sigNhanVien, setSigNhanVien] = useState(null);
  const [banGiao, setBanGiao] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const [dcRes, nvRes, pbRes] = await Promise.all([
        API.get('/dieu-chuyen'), API.get('/nhanvien'), API.get('/phongban')
      ]);
      setData(dcRes.data);
      setEmployees(nvRes.data);
      setPhongbans(pbRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSelectNV = (manv) => {
    const nv = employees.find(n => n.manv == manv);
    setForm({ ...form, manv, idpb_cu: nv?.idpb || '' });
  };

  // === TẠO QĐ ===
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/dieu-chuyen', { ...form, chuky_nguoilap: sigNguoiLap });
      showToast('Tạo quyết định điều chuyển thành công');
      setShowModal(false);
      setSigNguoiLap(null);
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Có lỗi xảy ra', 'error'); }
  };

  // === GỬI DUYỆT ===
  const handleSubmit = async (soqd) => {
    if (!window.confirm('Gửi duyệt quyết định này?')) return;
    try {
      await API.put(`/dieu-chuyen/${soqd}/submit`);
      showToast('Đã gửi duyệt');
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  // === DUYỆT (Manager ký) ===
  const handleApprove = async () => {
    if (!sigNguoiDuyet) return showToast('Vui lòng ký xác nhận', 'error');
    try {
      await API.put(`/dieu-chuyen/${approveModal.soqd}/approve`, { chuky_nguoiduyet: sigNguoiDuyet });
      showToast('Đã duyệt thành công');
      setApproveModal(null);
      setSigNguoiDuyet(null);
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  // === NV XÁC NHẬN + BÀN GIAO ===
  const handleConfirm = async () => {
    if (!sigNhanVien) return showToast('Vui lòng ký xác nhận', 'error');
    try {
      await API.put(`/dieu-chuyen/${confirmModal.soqd}/confirm`, {
        chuky_nhanvien: sigNhanVien,
        noidung_bangiao: banGiao
      });
      showToast('Xác nhận thành công — Nhân viên đã được chuyển phòng');
      setConfirmModal(null);
      setSigNhanVien(null);
      setBanGiao('');
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  // === TỪ CHỐI ===
  const handleReject = async (soqd) => {
    const lydo = window.prompt('Lý do từ chối:');
    if (lydo === null) return;
    try {
      await API.put(`/dieu-chuyen/${soqd}/reject`, { lydo_tuchoi: lydo });
      showToast('Đã từ chối');
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  // === XÓA ===
  const handleDelete = async (soqd) => {
    if (!window.confirm(`Xóa quyết định "${soqd}"?`)) return;
    try {
      await API.delete(`/dieu-chuyen/${soqd}`);
      showToast('Đã xóa');
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Chỉ xóa được khi ở trạng thái Nháp', 'error'); }
  };

  const getStatusBadge = (status) => {
    const s = STATUS_MAP[status] || STATUS_MAP.NHAP;
    return (
      <span className={`workflow-status ${s.cls}`}>
        <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{s.icon}</span>
        {s.label}
      </span>
    );
  };

  const canApprove = user.role === 'ADMIN' || user.role === 'MANAGER';

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-actions">
        <div></div>
        <button className="btn btn-primary" onClick={() => {
          setForm({ soqd: '', ngay: new Date().toISOString().split('T')[0], manv: '', idpb_cu: '', idpb_moi: '', lydo: '', ghichu: '' });
          setSigNguoiLap(null);
          setShowModal(true);
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span> Tạo QĐ điều chuyển
        </button>
      </div>

      {/* === BẢNG DỮ LIỆU === */}
      <div className="data-table-wrapper"><div className="table-container">
        <table className="data-table">
          <thead><tr>
            <th>Số QĐ</th><th>Nhân viên</th><th>Ngày</th><th>PB cũ → mới</th><th>Trạng thái</th><th>Thao tác</th>
          </tr></thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan="6"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">swap_horiz</span>Chưa có điều chuyển</div></td></tr>
            ) : data.map(dc => (
              <tr key={dc.soqd}>
                <td><span className="badge badge-info">{dc.soqd}</span></td>
                <td><strong>{dc.hoten}</strong></td>
                <td>{dc.ngay ? new Date(dc.ngay).toLocaleDateString('vi-VN') : '—'}</td>
                <td>{dc.tenpb_cu || '—'} → <strong>{dc.tenpb_moi || '—'}</strong></td>
                <td>{getStatusBadge(dc.trang_thai)}</td>
                <td>
                  <div className="table-actions">
                    {/* Xem chi tiết */}
                    <button className="btn-icon" onClick={() => setViewItem(dc)} title="Xem chi tiết">
                      <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>visibility</span>
                    </button>

                    {/* Gửi duyệt (chỉ khi NHAP) */}
                    {dc.trang_thai === 'NHAP' && (
                      <button className="btn-icon" onClick={() => handleSubmit(dc.soqd)} title="Gửi duyệt" style={{ color: 'var(--primary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>send</span>
                      </button>
                    )}

                    {/* Duyệt/Từ chối (Manager, khi CHO_DUYET) */}
                    {dc.trang_thai === 'CHO_DUYET' && canApprove && (
                      <>
                        <button className="btn-icon" onClick={() => { setApproveModal(dc); setSigNguoiDuyet(null); }} title="Duyệt & Ký" style={{ color: 'var(--success, #22c55e)' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>approval</span>
                        </button>
                        <button className="btn-icon" onClick={() => handleReject(dc.soqd)} title="Từ chối" style={{ color: 'var(--error)' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>block</span>
                        </button>
                      </>
                    )}

                    {/* NV xác nhận (khi DA_DUYET) */}
                    {dc.trang_thai === 'DA_DUYET' && (
                      <button className="btn-icon" onClick={() => { setConfirmModal(dc); setSigNhanVien(null); setBanGiao(''); }} title="Xác nhận & Bàn giao" style={{ color: 'var(--primary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>how_to_reg</span>
                      </button>
                    )}

                    {/* Xóa (chỉ NHAP) */}
                    {dc.trang_thai === 'NHAP' && (
                      <button className="btn-icon" onClick={() => handleDelete(dc.soqd)} title="Xóa" style={{ color: 'var(--error)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></div>

      {/* === MODAL TẠO MỚI === */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span> Tạo quyết định điều chuyển</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group"><label>Số quyết định *</label>
                    <input type="text" value={form.soqd} onChange={e => setForm({ ...form, soqd: e.target.value })} required placeholder="VD: QD-DC-001" />
                  </div>
                  <div className="form-group"><label>Ngày *</label>
                    <input type="date" value={form.ngay} onChange={e => setForm({ ...form, ngay: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group"><label>Nhân viên *</label>
                  <select value={form.manv} onChange={e => handleSelectNV(e.target.value)} required>
                    <option value="">-- Chọn nhân viên --</option>
                    {employees.map(nv => <option key={nv.manv} value={nv.manv}>{nv.hoten} ({nv.manv})</option>)}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Phòng ban cũ</label>
                    <select value={form.idpb_cu} disabled>
                      <option value="">--</option>
                      {phongbans.map(p => <option key={p.idpb} value={p.idpb}>{p.tenpb}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label>Phòng ban mới *</label>
                    <select value={form.idpb_moi} onChange={e => setForm({ ...form, idpb_moi: e.target.value })} required>
                      <option value="">-- Chọn --</option>
                      {phongbans.map(p => <option key={p.idpb} value={p.idpb}>{p.tenpb}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group"><label>Lý do</label>
                  <textarea rows="2" value={form.lydo} onChange={e => setForm({ ...form, lydo: e.target.value })} placeholder="Nhập lý do điều chuyển..." />
                </div>

                {/* Chữ ký người lập */}
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
                  <SignaturePad label="Người lập phiếu" subLabel="Ký và ghi rõ họ tên" onSave={setSigNguoiLap} width={280} height={120} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Tạo QĐ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* === MODAL DUYỆT (Manager ký) === */}
      {approveModal && (
        <div className="modal-overlay" onClick={() => setApproveModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>approval</span> Duyệt & Ký xác nhận</h2>
              <button className="modal-close" onClick={() => setApproveModal(null)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="modal-body">
              <div className="document-preview" style={{ padding: '20px' }}>
                <div className="doc-title">QUYẾT ĐỊNH ĐIỀU CHUYỂN</div>
                <div className="doc-date">Số: {approveModal.soqd}</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">Nhân viên:</span><span className="doc-info-value">{approveModal.hoten}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Ngày:</span><span className="doc-info-value">{approveModal.ngay ? new Date(approveModal.ngay).toLocaleDateString('vi-VN') : '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">PB cũ → mới:</span><span className="doc-info-value">{approveModal.tenpb_cu || '—'} → {approveModal.tenpb_moi || '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Lý do:</span><span className="doc-info-value">{approveModal.lydo || '—'}</span></div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                <SignaturePad label="Trưởng phòng duyệt" subLabel="Ký và ghi rõ họ tên" onSave={setSigNguoiDuyet} width={300} height={140} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setApproveModal(null)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleApprove} disabled={!sigNguoiDuyet}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>check</span> Duyệt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL XÁC NHẬN + BÀN GIAO === */}
      {confirmModal && (
        <div className="modal-overlay" onClick={() => setConfirmModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>how_to_reg</span> Xác nhận & Bàn giao công việc</h2>
              <button className="modal-close" onClick={() => setConfirmModal(null)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="modal-body">
              <div className="document-preview" style={{ padding: '20px' }}>
                <div className="doc-header">
                  <div className="doc-republic">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                  <div className="doc-motto">Độc lập – Tự do – Hạnh phúc</div>
                  <div className="doc-line"></div>
                </div>
                <div className="doc-title">BIÊN BẢN BÀN GIAO CÔNG VIỆC</div>
                <div className="doc-date">(Kèm theo QĐ Điều chuyển số: {confirmModal.soqd})</div>
                <div className="doc-info">
                  <div className="doc-info-row"><span className="doc-info-label">I. Bên giao:</span><span className="doc-info-value"><strong>{confirmModal.hoten}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Phòng ban cũ:</span><span className="doc-info-value">{confirmModal.tenpb_cu || '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">II. Chuyển đến:</span><span className="doc-info-value"><strong>{confirmModal.tenpb_moi || '—'}</strong></span></div>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '16px' }}>
                <label><strong>A. Nội dung bàn giao công việc</strong></label>
                <textarea rows="4" value={banGiao} onChange={e => setBanGiao(e.target.value)}
                  placeholder="1. Công việc đang thực hiện...&#10;2. Tài liệu bàn giao...&#10;3. Tài sản..." />
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '16px', flexWrap: 'wrap' }}>
                {/* Chữ ký người lập (đã ký) */}
                {confirmModal.chuky_nguoilap && (
                  <SignaturePad label="Người lập" subLabel="Đã ký" value={confirmModal.chuky_nguoilap} readOnly width={200} height={100} />
                )}
                {/* Chữ ký trưởng phòng (đã ký) */}
                {confirmModal.chuky_nguoiduyet && (
                  <SignaturePad label="Trưởng phòng" subLabel="Đã duyệt" value={confirmModal.chuky_nguoiduyet} readOnly width={200} height={100} />
                )}
                {/* NV ký mới */}
                <SignaturePad label="Nhân viên xác nhận" subLabel="Ký và ghi rõ họ tên" onSave={setSigNhanVien} width={240} height={120} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirmModal(null)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleConfirm} disabled={!sigNhanVien}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>check</span> Xác nhận bàn giao
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL XEM CHI TIẾT === */}
      {viewItem && (
        <div className="modal-overlay" onClick={() => setViewItem(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>description</span> Chi tiết quyết định {viewItem.soqd}</h2>
              <button className="modal-close" onClick={() => setViewItem(null)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="modal-body">
              <div className="document-preview">
                <div className="doc-header">
                  <div className="doc-republic">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                  <div className="doc-motto">Độc lập – Tự do – Hạnh phúc</div>
                  <div className="doc-line"></div>
                </div>
                <div className="doc-title">QUYẾT ĐỊNH ĐIỀU CHUYỂN NHÂN SỰ</div>
                <div className="doc-date">Số: {viewItem.soqd} — Ngày: {viewItem.ngay ? new Date(viewItem.ngay).toLocaleDateString('vi-VN') : '—'}</div>

                <div className="doc-info" style={{ marginTop: '20px' }}>
                  <div className="doc-info-row"><span className="doc-info-label">Nhân viên:</span><span className="doc-info-value"><strong>{viewItem.hoten}</strong> (MNV: {viewItem.manv})</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Phòng ban cũ:</span><span className="doc-info-value">{viewItem.tenpb_cu || '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Phòng ban mới:</span><span className="doc-info-value"><strong>{viewItem.tenpb_moi || '—'}</strong></span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Lý do:</span><span className="doc-info-value">{viewItem.lydo || '—'}</span></div>
                  <div className="doc-info-row"><span className="doc-info-label">Trạng thái:</span><span className="doc-info-value">{getStatusBadge(viewItem.trang_thai)}</span></div>
                  {viewItem.ngay_duyet && (
                    <div className="doc-info-row"><span className="doc-info-label">Ngày duyệt:</span><span className="doc-info-value">{new Date(viewItem.ngay_duyet).toLocaleDateString('vi-VN')}</span></div>
                  )}
                  {viewItem.noidung_bangiao && (
                    <div className="doc-info-row"><span className="doc-info-label">Bàn giao:</span><span className="doc-info-value" style={{ whiteSpace: 'pre-wrap' }}>{viewItem.noidung_bangiao}</span></div>
                  )}
                </div>

                {/* Chữ ký */}
                <div className="doc-signatures">
                  {viewItem.chuky_nguoilap && (
                    <div className="doc-sig-block">
                      <SignaturePad label="Người lập" subLabel="Đã ký" value={viewItem.chuky_nguoilap} readOnly width={180} height={90} />
                    </div>
                  )}
                  {viewItem.chuky_nguoiduyet && (
                    <div className="doc-sig-block">
                      <SignaturePad label="Trưởng phòng" subLabel="Đã duyệt" value={viewItem.chuky_nguoiduyet} readOnly width={180} height={90} />
                    </div>
                  )}
                  {viewItem.chuky_nhanvien && (
                    <div className="doc-sig-block">
                      <SignaturePad label="Nhân viên" subLabel="Đã xác nhận" value={viewItem.chuky_nhanvien} readOnly width={180} height={90} />
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setViewItem(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DieuChuyen;
