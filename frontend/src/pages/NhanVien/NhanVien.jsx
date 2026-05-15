import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axiosConfig';
import '../shared.css';

const TRANG_THAI_UV = {
  MOI: { label: 'Mới', badge: 'badge-info' },
  DANG_XU_LY: { label: 'Đang xử lý', badge: 'badge-warning' },
  DA_NHAN_VIEC: { label: 'Đã nhận việc', badge: 'badge-success' },
  TU_CHOI: { label: 'Từ chối', badge: 'badge-danger' },
};

const NhanVien = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('nhanvien');
  
  // ===== NHÂN VIÊN =====
  const [employees, setEmployees] = useState([]);
  const [phongBans, setPhongBans] = useState([]);
  const [chucVus, setChucVus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({
    hoten: '', gioitinh: true, ngaysinh: '', dienthoai: '', cccd: '',
    diachi: '', idpb: '', idcv: '',
  });

  // ===== ỨNG VIÊN =====
  const [ungviens, setUngViens] = useState([]);
  const [showUVModal, setShowUVModal] = useState(false);
  const [editingUVId, setEditingUVId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [uvForm, setUvForm] = useState({
    hoten: '', ngaysinh: '', gioitinh: 'Nam', sodienthoai: '', email: '', diachi: '',
    cmnd: '', vitri_ungtuyen: '', phongban_dukien: '', luong_dukien: '', ngay_nhanviec: '', ghi_chu: '', trang_thai: 'MOI',
  });

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  // ===== FETCH DATA =====
  const fetchData = useCallback(async () => {
    try {
      const [nvRes, pbRes, cvRes] = await Promise.all([
        API.get('/nhanvien'), API.get('/phongban'), API.get('/chucvu'),
      ]);
      setEmployees(nvRes.data);
      setPhongBans(pbRes.data);
      setChucVus(cvRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  const fetchUngVien = useCallback(async () => {
    try {
      const res = await API.get('/ungvien');
      setUngViens(res.data);
    } catch { /* silent */ }
  }, []);

  useEffect(() => { fetchData(); fetchUngVien(); }, [fetchData, fetchUngVien]);

  // ===== NHÂN VIÊN HANDLERS =====
  const handleSearch = async (value) => {
    setSearch(value);
    if (value.trim().length > 1) {
      try { const res = await API.get(`/nhanvien/search?q=${value}`); setEmployees(res.data); } catch { }
    } else if (value.trim().length === 0) { fetchData(); }
  };

  const resetForm = () => { setForm({ hoten: '', gioitinh: true, ngaysinh: '', dienthoai: '', cccd: '', diachi: '', idpb: '', idcv: '' }); setEditingId(null); };
  const openCreate = () => { resetForm(); setShowModal(true); };
  const openEdit = (nv) => {
    setForm({
      hoten: nv.hoten || '', gioitinh: nv.gioitinh ?? true,
      ngaysinh: nv.ngaysinh ? nv.ngaysinh.split('T')[0] : '',
      dienthoai: nv.dienthoai || '', cccd: nv.cccd || '', diachi: nv.diachi || '',
      idpb: nv.idpb || '', idcv: nv.idcv || '',
    });
    setEditingId(nv.manv);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, gioitinh: form.gioitinh === true || form.gioitinh === 'true', idpb: form.idpb || null, idcv: form.idcv || null, idbp: null, iddt: null, idtg: null, idtd: null, idca: null, hinhanh: null };
      if (editingId) { await API.put(`/nhanvien/${editingId}`, payload); showToast('Cập nhật thành công'); }
      else { await API.post('/nhanvien', payload); showToast('Thêm nhân viên thành công'); }
      setShowModal(false); resetForm(); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Có lỗi xảy ra', 'error'); }
  };

  const handleDelete = async (manv, hoten) => {
    if (!window.confirm(`Xác nhận cho nhân viên "${hoten}" nghỉ việc?`)) return;
    try { await API.delete(`/nhanvien/${manv}`); showToast('Đã cập nhật trạng thái'); fetchData(); }
    catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  // ===== ỨNG VIÊN HANDLERS =====
  const resetUVForm = () => setUvForm({ hoten: '', ngaysinh: '', gioitinh: 'Nam', sodienthoai: '', email: '', diachi: '', cmnd: '', vitri_ungtuyen: '', phongban_dukien: '', luong_dukien: '', ngay_nhanviec: '', ghi_chu: '', trang_thai: 'MOI' });
  const openUVCreate = () => { resetUVForm(); setEditingUVId(null); setShowUVModal(true); };
  const openUVEdit = (uv) => {
    setUvForm({
      hoten: uv.hoten || '', ngaysinh: uv.ngaysinh?.split('T')[0] || '', gioitinh: uv.gioitinh || 'Nam',
      sodienthoai: uv.sodienthoai || '', email: uv.email || '', diachi: uv.diachi || '',
      cmnd: uv.cmnd || '', vitri_ungtuyen: uv.vitri_ungtuyen || '', phongban_dukien: uv.phongban_dukien || '',
      luong_dukien: uv.luong_dukien || '', ngay_nhanviec: uv.ngay_nhanviec?.split('T')[0] || '',
      ghi_chu: uv.ghi_chu || '', trang_thai: uv.trang_thai || 'MOI',
    });
    setEditingUVId(uv.id);
    setShowUVModal(true);
  };

  const handleUVSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUVId) { await API.put(`/ungvien/${editingUVId}`, uvForm); showToast('Cập nhật ứng viên thành công'); }
      else { await API.post('/ungvien', uvForm); showToast('Thêm ứng viên thành công'); }
      setShowUVModal(false); fetchUngVien();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleUVDelete = async (id, name) => {
    if (!window.confirm(`Xóa ứng viên "${name}"?`)) return;
    try { await API.delete(`/ungvien/${id}`); showToast('Xóa thành công'); fetchUngVien(); }
    catch { showToast('Không thể xóa', 'error'); }
  };

  const filteredUV = filterStatus ? ungviens.filter(d => d.trang_thai === filterStatus) : ungviens;
  const formatCurrency = (n) => n ? new Intl.NumberFormat('vi-VN').format(n) + ' ₫' : '—';

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* ===== TABS ===== */}
      <div className="page-tabs">
        <button className={`page-tab ${activeTab === 'nhanvien' ? 'active' : ''}`} onClick={() => setActiveTab('nhanvien')}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>group</span> Nhân viên <span className="tab-count">{employees.length}</span>
        </button>
        <button className={`page-tab ${activeTab === 'ungvien' ? 'active' : ''}`} onClick={() => setActiveTab('ungvien')}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>person_search</span> Ứng viên <span className="tab-count">{ungviens.length}</span>
        </button>
      </div>

      {/* =============== TAB: NHÂN VIÊN =============== */}
      {activeTab === 'nhanvien' && (
        <>
          <div className="page-actions">
            <div className="search-box">
              <input type="text" placeholder="Tìm theo tên, CCCD, SĐT..." value={search} onChange={(e) => handleSearch(e.target.value)} id="search-employee" />
            </div>
            <button className="btn btn-primary" onClick={openCreate} id="btn-add-employee">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>person_add</span> Thêm nhân viên
            </button>
          </div>

          <div className="data-table-wrapper">
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr>
                  <th>Mã NV</th><th>Họ tên</th><th>Giới tính</th><th>Ngày sinh</th><th>Điện thoại</th><th>CCCD</th><th>Phòng ban</th><th>Chức vụ</th><th style={{ minWidth: '80px' }}>Thao tác</th>
                </tr></thead>
                <tbody>
                  {employees.length === 0 ? (
                    <tr><td colSpan="9"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">group</span>Chưa có nhân viên</div></td></tr>
                  ) : employees.map((nv) => (
                    <tr key={nv.manv}>
                      <td><span className="badge badge-info">NV{String(nv.manv).padStart(4, '0')}</span></td>
                      <td><strong>{nv.hoten}</strong></td>
                      <td>{nv.gioitinh ? 'Nam' : 'Nữ'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{nv.ngaysinh ? new Date(nv.ngaysinh).toLocaleDateString('vi-VN') : '—'}</td>
                      <td>{nv.dienthoai || '—'}</td>
                      <td>{nv.cccd || '—'}</td>
                      <td>{nv.tenpb || '—'}</td>
                      <td>{nv.tencv || '—'}</td>
                      <td>
                        <div className="table-actions" style={{ opacity: 1 }}>
                          <button className="btn-icon" onClick={() => openEdit(nv)} title="Sửa"><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>edit</span></button>
                          <button className="btn-icon" onClick={() => handleDelete(nv.manv, nv.hoten)} title="Nghỉ việc" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>person_off</span></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* =============== TAB: ỨNG VIÊN =============== */}
      {activeTab === 'ungvien' && (
        <>
          <div className="page-actions">
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--outline-variant)', fontSize: '13px', fontFamily: 'var(--font-main)' }}>
                <option value="">Tất cả trạng thái</option>
                {Object.entries(TRANG_THAI_UV).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" onClick={openUVCreate}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>person_add</span> Thêm ứng viên
            </button>
          </div>

          <div className="data-table-wrapper">
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr>
                  <th>Họ tên</th><th>Vị trí</th><th>SĐT</th><th>Phòng ban</th><th>Lương dự kiến</th><th>Trạng thái</th><th style={{ minWidth: '120px' }}>Thao tác</th>
                </tr></thead>
                <tbody>
                  {filteredUV.length === 0 ? (
                    <tr><td colSpan="7"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">person_search</span>Chưa có ứng viên</div></td></tr>
                  ) : filteredUV.map(uv => (
                    <tr key={uv.id}>
                      <td><strong>{uv.hoten}</strong><div style={{ fontSize: '11px', color: 'var(--outline)' }}>{uv.cmnd || ''}</div></td>
                      <td>{uv.vitri_ungtuyen || '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{uv.sodienthoai || '—'}</td>
                      <td>{uv.ten_phongban || '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatCurrency(uv.luong_dukien)}</td>
                      <td><span className={`badge ${TRANG_THAI_UV[uv.trang_thai]?.badge || 'badge-neutral'}`}>{TRANG_THAI_UV[uv.trang_thai]?.label || uv.trang_thai}</span></td>
                      <td>
                        <div className="table-actions" style={{ opacity: 1 }}>
                          <button className="btn-icon" onClick={() => navigate(`/giay-to/${uv.id}`)} title="Giấy tờ"><span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--primary)' }}>description</span></button>
                          <button className="btn-icon" onClick={() => openUVEdit(uv)} title="Sửa"><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>edit</span></button>
                          <button className="btn-icon" onClick={() => handleUVDelete(uv.id, uv.hoten)} title="Xóa" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ===== MODAL: NHÂN VIÊN ===== */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Sửa nhân viên' : 'Thêm nhân viên mới'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group"><label>Họ tên *</label><input type="text" value={form.hoten} onChange={e => setForm({ ...form, hoten: e.target.value })} required /></div>
                <div className="form-row">
                  <div className="form-group"><label>Giới tính</label>
                    <select value={form.gioitinh} onChange={e => setForm({ ...form, gioitinh: e.target.value })}><option value={true}>Nam</option><option value={false}>Nữ</option></select>
                  </div>
                  <div className="form-group"><label>Ngày sinh</label><input type="date" value={form.ngaysinh} onChange={e => setForm({ ...form, ngaysinh: e.target.value })} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Điện thoại</label><input type="text" value={form.dienthoai} onChange={e => setForm({ ...form, dienthoai: e.target.value })} /></div>
                  <div className="form-group"><label>CCCD *</label><input type="text" value={form.cccd} onChange={e => setForm({ ...form, cccd: e.target.value })} required /></div>
                </div>
                <div className="form-group"><label>Địa chỉ</label><input type="text" value={form.diachi} onChange={e => setForm({ ...form, diachi: e.target.value })} /></div>
                <div className="form-row">
                  <div className="form-group"><label>Phòng ban</label>
                    <select value={form.idpb} onChange={e => setForm({ ...form, idpb: e.target.value })}><option value="">-- Chọn --</option>{phongBans.map(pb => <option key={pb.idpb} value={pb.idpb}>{pb.tenpb}</option>)}</select>
                  </div>
                  <div className="form-group"><label>Chức vụ</label>
                    <select value={form.idcv} onChange={e => setForm({ ...form, idcv: e.target.value })}><option value="">-- Chọn --</option>{chucVus.map(cv => <option key={cv.idcv} value={cv.idcv}>{cv.tencv}</option>)}</select>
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

      {/* ===== MODAL: ỨNG VIÊN ===== */}
      {showUVModal && (
        <div className="modal-overlay" onClick={() => setShowUVModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>person_add</span>{editingUVId ? 'Sửa ứng viên' : 'Thêm ứng viên mới'}</h2>
              <button className="modal-close" onClick={() => setShowUVModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleUVSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group"><label>Họ tên *</label><input type="text" value={uvForm.hoten} onChange={e => setUvForm({ ...uvForm, hoten: e.target.value })} required /></div>
                  <div className="form-group"><label>Giới tính</label>
                    <select value={uvForm.gioitinh} onChange={e => setUvForm({ ...uvForm, gioitinh: e.target.value })}><option value="Nam">Nam</option><option value="Nữ">Nữ</option></select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Ngày sinh</label><input type="date" value={uvForm.ngaysinh} onChange={e => setUvForm({ ...uvForm, ngaysinh: e.target.value })} /></div>
                  <div className="form-group"><label>CMND/CCCD</label><input type="text" value={uvForm.cmnd} onChange={e => setUvForm({ ...uvForm, cmnd: e.target.value })} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Số điện thoại</label><input type="tel" value={uvForm.sodienthoai} onChange={e => setUvForm({ ...uvForm, sodienthoai: e.target.value })} /></div>
                  <div className="form-group"><label>Email</label><input type="email" value={uvForm.email} onChange={e => setUvForm({ ...uvForm, email: e.target.value })} /></div>
                </div>
                <div className="form-group"><label>Địa chỉ</label><input type="text" value={uvForm.diachi} onChange={e => setUvForm({ ...uvForm, diachi: e.target.value })} /></div>
                <div className="form-row">
                  <div className="form-group"><label>Vị trí ứng tuyển *</label><input type="text" value={uvForm.vitri_ungtuyen} onChange={e => setUvForm({ ...uvForm, vitri_ungtuyen: e.target.value })} required /></div>
                  <div className="form-group"><label>Phòng ban dự kiến</label>
                    <select value={uvForm.phongban_dukien} onChange={e => setUvForm({ ...uvForm, phongban_dukien: e.target.value })}><option value="">— Chọn —</option>{phongBans.map(pb => <option key={pb.idpb} value={pb.idpb}>{pb.tenpb}</option>)}</select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Lương dự kiến (₫)</label><input type="number" value={uvForm.luong_dukien} onChange={e => setUvForm({ ...uvForm, luong_dukien: e.target.value })} /></div>
                  <div className="form-group"><label>Ngày nhận việc</label><input type="date" value={uvForm.ngay_nhanviec} onChange={e => setUvForm({ ...uvForm, ngay_nhanviec: e.target.value })} /></div>
                </div>
                {editingUVId && (
                  <div className="form-group"><label>Trạng thái</label>
                    <select value={uvForm.trang_thai} onChange={e => setUvForm({ ...uvForm, trang_thai: e.target.value })}>
                      {Object.entries(TRANG_THAI_UV).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </div>
                )}
                <div className="form-group"><label>Ghi chú</label><textarea rows="2" value={uvForm.ghi_chu} onChange={e => setUvForm({ ...uvForm, ghi_chu: e.target.value })} style={{ resize: 'vertical' }} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowUVModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">{editingUVId ? 'Cập nhật' : 'Thêm mới'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NhanVien;
