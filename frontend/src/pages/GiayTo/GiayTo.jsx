import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/axiosConfig';
import SignaturePad from '../../components/SignaturePad/SignaturePad';
import '../shared.css';
import './GiayTo.css';

const LOAI_GIAYTO = {
  THU_MOI: 'Thư mời nhận việc',
  CAM_KET_BM: 'Cam kết bảo mật thông tin',
  HOP_DONG_THU: 'Hợp đồng thử việc',
};

const TRANG_THAI_GT = {
  NHAP: { label: 'Nháp', badge: 'badge-neutral' },
  CHO_KY: { label: 'Chờ ký', badge: 'badge-warning' },
  DA_KY: { label: 'Đã ký', badge: 'badge-success' },
  TU_CHOI: { label: 'Từ chối', badge: 'badge-danger' },
};

// Template nội dung mặc định
const getTemplate = (loai, ungvien) => {
  const name = ungvien?.hoten || '[Họ tên ứng viên]';
  const pos = ungvien?.vitri_ungtuyen || '[Vị trí]';
  const dept = ungvien?.ten_phongban || '[Phòng ban]';
  const salary = ungvien?.luong_dukien ? new Intl.NumberFormat('vi-VN').format(ungvien.luong_dukien) + ' VNĐ' : '[Mức lương]';
  const startDate = ungvien?.ngay_nhanviec ? new Date(ungvien.ngay_nhanviec).toLocaleDateString('vi-VN') : '[Ngày nhận việc]';

  switch (loai) {
    case 'THU_MOI': return `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập – Tự do – Hạnh phúc\n\n═══════════════════════════\nTHƯ MỜI NHẬN VIỆC\n═══════════════════════════\n\nKính gửi: Ông/Bà ${name}\n\nSau quá trình tuyển dụng, Công ty trân trọng thông báo Ông/Bà đã được chọn vào vị trí:\n\n• Vị trí: ${pos}\n• Phòng ban: ${dept}\n• Mức lương: ${salary}/tháng\n• Ngày bắt đầu: ${startDate}\n• Thời gian thử việc: 02 tháng\n\nVui lòng xác nhận bằng cách ký vào thư này trước ngày nhận việc.\n\nTrân trọng,\nPhòng Nhân sự`;

    case 'CAM_KET_BM': return `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập – Tự do – Hạnh phúc\n\n═══════════════════════════\nCAM KẾT BẢO MẬT THÔNG TIN\n═══════════════════════════\n\nTôi, ${name}, cam kết:\n\n1. Không tiết lộ bất kỳ thông tin bảo mật nào của Công ty cho bên thứ ba.\n2. Chỉ sử dụng thông tin được cung cấp cho mục đích công việc.\n3. Bảo vệ an toàn dữ liệu, tài liệu, mã nguồn và bí mật kinh doanh.\n4. Không sao chép, chuyển giao tài liệu nội bộ ra ngoài công ty.\n5. Cam kết này có hiệu lực trong suốt thời gian làm việc và 02 năm sau khi nghỉ việc.\n\nNếu vi phạm, tôi chịu hoàn toàn trách nhiệm trước pháp luật.\n\nNgười cam kết: ${name}`;

    case 'HOP_DONG_THU': return `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập – Tự do – Hạnh phúc\n\n═══════════════════════════\nHỢP ĐỒNG THỬ VIỆC\n═══════════════════════════\n\nBên A (Công ty): HRM Corporate\nBên B (Người lao động): ${name}\n• CMND/CCCD: ${ungvien?.cmnd || '[Số CMND]'}\n• Địa chỉ: ${ungvien?.diachi || '[Địa chỉ]'}\n\nĐIỀU 1: Nội dung công việc\n- Vị trí: ${pos}\n- Phòng ban: ${dept}\n- Thời gian thử việc: 02 tháng kể từ ${startDate}\n\nĐIỀU 2: Chế độ lương\n- Lương thử việc: 85% × ${salary} = ${ungvien?.luong_dukien ? new Intl.NumberFormat('vi-VN').format(ungvien.luong_dukien * 0.85) + ' VNĐ' : '[...]'}/tháng\n- Sau thử việc: ${salary}/tháng\n\nĐIỀU 3: Quyền và nghĩa vụ\n- Bên B tuân thủ nội quy, quy chế của Công ty.\n- Bên A đảm bảo điều kiện làm việc theo quy định pháp luật.\n\nHai bên cam kết thực hiện đúng các điều khoản trên.`;

    default: return '';
  }
};

const GiayTo = () => {
  const { id_ungvien } = useParams();
  const navigate = useNavigate();
  const [ungvien, setUngVien] = useState(null);
  const [giaytos, setGiayTos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [selectedGT, setSelectedGT] = useState(null);
  const [createForm, setCreateForm] = useState({ loai: 'THU_MOI', tieu_de: '', noi_dung: '' });
  const [companySignature, setCompanySignature] = useState(null);
  const [candidateSignature, setCandidateSignature] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchData = useCallback(async () => {
    try {
      const [uvRes, gtRes] = await Promise.all([
        API.get(`/ungvien/${id_ungvien}`),
        API.get(`/giayto/ungvien/${id_ungvien}`),
      ]);
      setUngVien(uvRes.data);
      setGiayTos(gtRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, [id_ungvien]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Khi chọn loại giấy tờ → auto-fill template
  const handleLoaiChange = (loai) => {
    setCreateForm({
      loai,
      tieu_de: LOAI_GIAYTO[loai] || '',
      noi_dung: getTemplate(loai, ungvien),
    });
  };

  const openCreate = () => {
    const loai = 'THU_MOI';
    setCreateForm({ loai, tieu_de: LOAI_GIAYTO[loai], noi_dung: getTemplate(loai, ungvien) });
    setCompanySignature(null);
    setShowCreateModal(true);
  };

  // Tạo giấy tờ
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/giayto', { id_ungvien, ...createForm });
      showToast('Tạo giấy tờ thành công');
      setShowCreateModal(false);
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi tạo giấy tờ', 'error'); }
  };

  // Gửi duyệt + ký công ty
  const handleSubmit = async (gt) => {
    if (!companySignature) { showToast('Vui lòng ký trước khi gửi', 'error'); return; }
    try {
      await API.patch(`/giayto/${gt.id}/submit`, { chuky_congty: companySignature });
      showToast('Đã gửi cho ứng viên ký');
      setShowViewModal(false);
      setCompanySignature(null);
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi gửi duyệt', 'error'); }
  };

  // Ứng viên ký
  const handleSign = async () => {
    if (!candidateSignature) { showToast('Vui lòng ký trước', 'error'); return; }
    try {
      await API.patch(`/giayto/${selectedGT.id}/sign`, { chuky_ungvien: candidateSignature });
      showToast('Ứng viên đã ký thành công');
      setShowSignModal(false);
      setCandidateSignature(null);
      fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi ký', 'error'); }
  };

  // Từ chối
  const handleReject = async (id) => {
    if (!window.confirm('Từ chối giấy tờ này?')) return;
    try { await API.patch(`/giayto/${id}/reject`); showToast('Đã từ chối'); fetchData(); }
    catch (err) { showToast('Lỗi', 'error'); }
  };

  // Xóa
  const handleDelete = async (id) => {
    if (!window.confirm('Xóa giấy tờ này?')) return;
    try { await API.delete(`/giayto/${id}`); showToast('Xóa thành công'); fetchData(); }
    catch (err) { showToast('Lỗi', 'error'); }
  };

  // View detail
  const openView = async (gt) => {
    try {
      const res = await API.get(`/giayto/${gt.id}`);
      setSelectedGT(res.data);
      setCompanySignature(null);
      setShowViewModal(true);
    } catch { showToast('Lỗi tải chi tiết', 'error'); }
  };

  // Mở modal ký ứng viên
  const openSign = (gt) => {
    setSelectedGT(gt);
    setCandidateSignature(null);
    setShowSignModal(true);
  };

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* Header thông tin ứng viên */}
      <div className="giayto-header">
        <button className="btn btn-secondary" onClick={() => navigate('/ung-vien')} style={{ flexShrink: 0 }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span> Quay lại
        </button>
        <div className="giayto-uv-info">
          <h2>{ungvien?.hoten || '—'}</h2>
          <div className="giayto-uv-meta">
            <span><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>work</span> {ungvien?.vitri_ungtuyen || '—'}</span>
            <span><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>apartment</span> {ungvien?.ten_phongban || '—'}</span>
            <span><span className="material-symbols-outlined" style={{ fontSize: '14px' }}>badge</span> {ungvien?.cmnd || '—'}</span>
          </div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>note_add</span> Tạo giấy tờ
        </button>
      </div>

      {/* Danh sách giấy tờ */}
      <div className="data-table-wrapper">
        <table className="data-table">
          <thead><tr><th>Loại</th><th>Tiêu đề</th><th>Trạng thái</th><th>Ngày tạo</th><th>Ngày ký</th><th>Thao tác</th></tr></thead>
          <tbody>
            {giaytos.length === 0 ? (
              <tr><td colSpan="6"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">description</span>Chưa có giấy tờ</div></td></tr>
            ) : giaytos.map(gt => (
              <tr key={gt.id}>
                <td><span className="badge badge-info">{LOAI_GIAYTO[gt.loai] || gt.loai}</span></td>
                <td><strong>{gt.tieu_de}</strong></td>
                <td><span className={`badge ${TRANG_THAI_GT[gt.trang_thai]?.badge || 'badge-neutral'}`}>{TRANG_THAI_GT[gt.trang_thai]?.label || gt.trang_thai}</span></td>
                <td>{gt.ngay_tao ? new Date(gt.ngay_tao).toLocaleDateString('vi-VN') : '—'}</td>
                <td>{gt.ngay_ky ? new Date(gt.ngay_ky).toLocaleDateString('vi-VN') : '—'}</td>
                <td>
                  <div className="table-actions" style={{ opacity: 1 }}>
                    <button className="btn-icon" onClick={() => openView(gt)} title="Xem"><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>visibility</span></button>
                    {gt.trang_thai === 'CHO_KY' && (
                      <button className="btn-icon" onClick={() => openSign(gt)} title="Ứng viên ký" style={{ color: 'var(--success)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>draw</span></button>
                    )}
                    {gt.trang_thai === 'NHAP' && (
                      <button className="btn-icon" onClick={() => handleDelete(gt.id)} title="Xóa" style={{ color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal: Tạo giấy tờ */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content giayto-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>note_add</span>Tạo giấy tờ mới</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Loại giấy tờ *</label>
                  <select value={createForm.loai} onChange={e => handleLoaiChange(e.target.value)}>
                    {Object.entries(LOAI_GIAYTO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Tiêu đề</label>
                  <input type="text" value={createForm.tieu_de} onChange={e => setCreateForm({ ...createForm, tieu_de: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Nội dung</label>
                  <textarea rows="14" value={createForm.noi_dung} onChange={e => setCreateForm({ ...createForm, noi_dung: e.target.value })} className="giayto-textarea" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Tạo giấy tờ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Xem chi tiết + Ký công ty */}
      {showViewModal && selectedGT && (
        <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
          <div className="modal-content giayto-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>description</span>{selectedGT.tieu_de}</h2>
              <button className="modal-close" onClick={() => setShowViewModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="modal-body">
              <div className="giayto-document">
                <pre className="giayto-content">{selectedGT.noi_dung}</pre>
              </div>

              {/* Khu vực chữ ký */}
              <div className="giayto-signatures">
                <div className="signature-col">
                  <SignaturePad
                    label="Đại diện Công ty"
                    subLabel="Ký và đóng dấu"
                    value={selectedGT.chuky_congty}
                    readOnly={selectedGT.trang_thai !== 'NHAP'}
                    onSave={setCompanySignature}
                    width={280} height={140}
                  />
                </div>
                <div className="signature-col">
                  <SignaturePad
                    label="Ứng viên"
                    subLabel={selectedGT.ten_ungvien || 'Ký và ghi rõ họ tên'}
                    value={selectedGT.chuky_ungvien}
                    readOnly={true}
                    width={280} height={140}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              {selectedGT.trang_thai === 'NHAP' && (
                <>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowViewModal(false)}>Đóng</button>
                  <button type="button" className="btn btn-primary" onClick={() => handleSubmit(selectedGT)} disabled={!companySignature}>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>send</span> Gửi cho ứng viên ký
                  </button>
                </>
              )}
              {selectedGT.trang_thai === 'CHO_KY' && (
                <>
                  <button type="button" className="btn btn-danger" onClick={() => { handleReject(selectedGT.id); setShowViewModal(false); }}>Từ chối</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowViewModal(false)}>Đóng</button>
                </>
              )}
              {(selectedGT.trang_thai === 'DA_KY' || selectedGT.trang_thai === 'TU_CHOI') && (
                <button type="button" className="btn btn-secondary" onClick={() => setShowViewModal(false)}>Đóng</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Ứng viên ký */}
      {showSignModal && selectedGT && (
        <div className="modal-overlay" onClick={() => setShowSignModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>draw</span>Ứng viên ký xác nhận</h2>
              <button className="modal-close" onClick={() => setShowSignModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '16px', color: 'var(--on-surface-variant)', fontSize: '14px' }}>
                Giấy tờ: <strong>{selectedGT.tieu_de}</strong>
              </p>
              <SignaturePad
                label={ungvien?.hoten || 'Ứng viên'}
                subLabel="Ký và ghi rõ họ tên"
                onSave={setCandidateSignature}
                width={360} height={180}
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowSignModal(false)}>Hủy</button>
              <button type="button" className="btn btn-primary" onClick={handleSign} disabled={!candidateSignature}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check</span> Xác nhận ký
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GiayTo;
