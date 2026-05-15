import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import SignaturePad from '../../components/SignaturePad/SignaturePad';
import '../../components/SignaturePad/SignaturePad.css';
import '../shared.css';

const formatVND = (v) => v ? Math.round(Number(v)).toLocaleString('vi-VN') + 'đ' : '0đ';

const Luong = () => {
  const [kycongs, setKycongs] = useState([]);
  const [selectedKC, setSelectedKC] = useState(null);
  const [bangLuong, setBangLuong] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [showCreateKC, setShowCreateKC] = useState(false);
  const [viewSlip, setViewSlip] = useState(null);
  const [toast, setToast] = useState(null);
  const [kcForm, setKcForm] = useState({ thang: new Date().getMonth() + 1, nam: new Date().getFullYear(), ngaycongtrongthang: 22 });

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 4000); };

  const fetchKyCong = useCallback(async () => {
    try {
      const res = await API.get('/luong/kycong');
      setKycongs(res.data);
      if (res.data.length > 0 && !selectedKC) setSelectedKC(res.data[0].idkycong);
    } catch { showToast('Lỗi tải kỳ công', 'error'); }
    finally { setLoading(false); }
  }, []);

  const fetchBangLuong = useCallback(async () => {
    if (!selectedKC) return;
    try {
      const res = await API.get(`/luong/${selectedKC}`);
      setBangLuong(res.data);
    } catch { showToast('Lỗi tải bảng lương', 'error'); }
  }, [selectedKC]);

  useEffect(() => { fetchKyCong(); }, [fetchKyCong]);
  useEffect(() => { fetchBangLuong(); }, [fetchBangLuong]);

  const handleCreateKC = async (e) => {
    e.preventDefault();
    try {
      await API.post('/luong/kycong', kcForm);
      showToast('Tạo kỳ công thành công');
      setShowCreateKC(false);
      fetchKyCong();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi', 'error'); }
  };

  const handleTinhLuongAll = async () => {
    if (!selectedKC) return showToast('Chọn kỳ công trước', 'error');
    if (!window.confirm('Tính lương cho TẤT CẢ nhân viên trong kỳ này?')) return;
    setCalculating(true);
    try {
      const res = await API.post('/luong/tinhluong-all', { idkycong: selectedKC });
      showToast(res.data.message);
      fetchBangLuong();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi tính lương', 'error'); }
    finally { setCalculating(false); }
  };

  const currentKC = kycongs.find(k => k.idkycong === selectedKC);

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* Header actions */}
      <div className="page-actions" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <select value={selectedKC || ''} onChange={e => setSelectedKC(parseInt(e.target.value))}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--outline-variant)', minWidth: '180px' }}>
            <option value="">-- Chọn kỳ công --</option>
            {kycongs.map(kc => (
              <option key={kc.idkycong} value={kc.idkycong}>
                Tháng {kc.thang}/{kc.nam} ({kc.ngaycongtrongthang} ngày)
              </option>
            ))}
          </select>
          <button className="btn btn-secondary" onClick={() => setShowCreateKC(true)}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span> Tạo kỳ công
          </button>
        </div>
        <button className="btn btn-primary" onClick={handleTinhLuongAll} disabled={!selectedKC || calculating}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{calculating ? 'hourglass_top' : 'calculate'}</span>
          {calculating ? 'Đang tính...' : 'Tính lương tất cả'}
        </button>
      </div>

      {/* Bảng lương */}
      <div className="data-table-wrapper"><div className="table-container">
        <table className="data-table">
          <thead><tr>
            <th>MNV</th><th>Họ tên</th><th>Phòng ban</th><th>Ngày công</th>
            <th>Phụ cấp</th><th>Khấu trừ BH</th><th style={{ color: 'var(--primary)', fontWeight: 700 }}>Thực lãnh</th><th>Phiếu lương</th>
          </tr></thead>
          <tbody>
            {bangLuong.length === 0 ? (
              <tr><td colSpan="8"><div className="table-empty">
                <span className="material-symbols-outlined table-empty-icon">payments</span>
                {selectedKC ? 'Chưa tính lương — Nhấn "Tính lương tất cả"' : 'Chọn kỳ công để xem'}
              </div></td></tr>
            ) : bangLuong.map(bl => {
              const tongKhauTru = (parseFloat(bl.khautru_bhxh) || 0) + (parseFloat(bl.khautru_bhyt) || 0) + (parseFloat(bl.khautru_bhtn) || 0);
              return (
                <tr key={bl.manv}>
                  <td>{bl.manv}</td>
                  <td><strong>{bl.hoten}</strong></td>
                  <td>{bl.tenpb || '—'}</td>
                  <td><span className="badge badge-info">{bl.ngaycong}</span></td>
                  <td>{formatVND(bl.phucap)}</td>
                  <td style={{ color: 'var(--error)' }}>{formatVND(tongKhauTru)}</td>
                  <td><strong style={{ color: 'var(--primary)' }}>{formatVND(bl.thuclanh)}</strong></td>
                  <td>
                    <button className="btn-icon" onClick={() => setViewSlip(bl)} title="Xem phiếu lương">
                      <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>receipt_long</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {bangLuong.length > 0 && (
            <tfoot>
              <tr style={{ fontWeight: 700 }}>
                <td colSpan="4">Tổng cộng ({bangLuong.length} nhân viên)</td>
                <td>{formatVND(bangLuong.reduce((s, b) => s + (parseFloat(b.phucap) || 0), 0))}</td>
                <td style={{ color: 'var(--error)' }}>{formatVND(bangLuong.reduce((s, b) => s + (parseFloat(b.khautru_bhxh) || 0) + (parseFloat(b.khautru_bhyt) || 0) + (parseFloat(b.khautru_bhtn) || 0), 0))}</td>
                <td style={{ color: 'var(--primary)' }}>{formatVND(bangLuong.reduce((s, b) => s + (parseFloat(b.thuclanh) || 0), 0))}</td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div></div>

      {/* Modal tạo kỳ công */}
      {showCreateKC && (
        <div className="modal-overlay" onClick={() => setShowCreateKC(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header"><h2>Tạo kỳ công mới</h2><button className="modal-close" onClick={() => setShowCreateKC(false)}><span className="material-symbols-outlined">close</span></button></div>
            <form onSubmit={handleCreateKC}><div className="modal-body">
              <div className="form-row">
                <div className="form-group"><label>Tháng *</label>
                  <select value={kcForm.thang} onChange={e => setKcForm({ ...kcForm, thang: parseInt(e.target.value) })}>
                    {[...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Năm *</label>
                  <input type="number" value={kcForm.nam} onChange={e => setKcForm({ ...kcForm, nam: parseInt(e.target.value) })} />
                </div>
              </div>
              <div className="form-group"><label>Ngày công trong tháng</label>
                <input type="number" value={kcForm.ngaycongtrongthang} onChange={e => setKcForm({ ...kcForm, ngaycongtrongthang: parseInt(e.target.value) })} />
              </div>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowCreateKC(false)}>Hủy</button><button type="submit" className="btn btn-primary">Tạo</button></div></form>
          </div>
        </div>
      )}

      {/* Modal PHIẾU LƯƠNG chi tiết */}
      {viewSlip && (
        <div className="modal-overlay" onClick={() => setViewSlip(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '750px' }}>
            <div className="modal-header"><h2>Phiếu lương — {viewSlip.hoten}</h2><button className="modal-close" onClick={() => setViewSlip(null)}><span className="material-symbols-outlined">close</span></button></div>
            <div className="modal-body">
              <div className="document-preview" style={{ padding: '24px' }}>
                <div className="doc-header" style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700 }}>Công ty ....................</div>
                  <div style={{ fontSize: '12px' }}>Địa chỉ:....................</div>
                </div>
                <div className="doc-title" style={{ margin: '16px 0 8px' }}>PHIẾU LƯƠNG</div>
                <div className="doc-date">Tháng {currentKC?.thang}/{currentKC?.nam}</div>

                <table className="doc-table" style={{ marginTop: '16px' }}>
                  <tbody>
                    <tr><td><strong>Mã Nhân Viên</strong></td><td>{viewSlip.manv}</td><td><strong>Lương đóng BHBB</strong></td><td>{formatVND(viewSlip.khautru_bhxh ? parseFloat(viewSlip.khautru_bhxh) / 0.08 : 0)}</td></tr>
                    <tr><td><strong>Họ Và Tên</strong></td><td>{viewSlip.hoten}</td><td><strong>Ngày công đi làm</strong></td><td>{viewSlip.ngaycong}</td></tr>
                    <tr><td><strong>Chức Danh</strong></td><td>{viewSlip.tencv || '—'}</td><td><strong>Ngày công chuẩn</strong></td><td>{currentKC?.ngaycongtrongthang || 22}</td></tr>
                  </tbody>
                </table>

                <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                  {/* THU NHẬP */}
                  <div style={{ flex: 1 }}>
                    <table className="doc-table">
                      <thead><tr><th>STT</th><th>Các Khoản Thu Nhập</th><th style={{ textAlign: 'right' }}>Số tiền</th></tr></thead>
                      <tbody>
                        <tr><td>1</td><td>Lương Chính</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.thuclanh ? parseFloat(viewSlip.thuclanh) + (parseFloat(viewSlip.khautru_bhxh) || 0) + (parseFloat(viewSlip.khautru_bhyt) || 0) + (parseFloat(viewSlip.khautru_bhtn) || 0) - (parseFloat(viewSlip.phucap) || 0) : 0)}</td></tr>
                        <tr><td>2</td><td colSpan="2"><strong>Phụ Cấp:</strong></td></tr>
                        <tr><td>2.1</td><td>Trách nhiệm</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.phucap_trachnhiem)}</td></tr>
                        <tr><td>2.2</td><td>Ăn trưa</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.phucap_antrua)}</td></tr>
                        <tr><td>2.3</td><td>Điện thoại</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.phucap_dienthoai)}</td></tr>
                        <tr><td>2.4</td><td>Xăng xe</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.phucap_xangxe)}</td></tr>
                        <tr><td>2.5</td><td>Nhà ở</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.phucap_nhao)}</td></tr>
                        <tr><td>2.6</td><td>Nuôi con nhỏ</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.phucap_nuoicon)}</td></tr>
                      </tbody>
                      <tfoot><tr><td colSpan="2"><strong>Tổng Thu Nhập</strong></td><td style={{ textAlign: 'right', fontWeight: 700 }}>{formatVND(parseFloat(viewSlip.thuclanh || 0) + (parseFloat(viewSlip.khautru_bhxh) || 0) + (parseFloat(viewSlip.khautru_bhyt) || 0) + (parseFloat(viewSlip.khautru_bhtn) || 0))}</td></tr></tfoot>
                    </table>
                  </div>

                  {/* KHẤU TRỪ */}
                  <div style={{ flex: 1 }}>
                    <table className="doc-table">
                      <thead><tr><th>STT</th><th>Các Khoản Trừ Vào Lương</th><th style={{ textAlign: 'right' }}>Số tiền</th></tr></thead>
                      <tbody>
                        <tr><td>1</td><td colSpan="2"><strong>Bảo Hiểm Bắt Buộc</strong></td></tr>
                        <tr><td>1.1</td><td>Bảo hiểm xã hội (8%)</td><td style={{ textAlign: 'right', color: '#dc2626' }}>{formatVND(viewSlip.khautru_bhxh)}</td></tr>
                        <tr><td>1.2</td><td>Bảo hiểm y tế (1.5%)</td><td style={{ textAlign: 'right', color: '#dc2626' }}>{formatVND(viewSlip.khautru_bhyt)}</td></tr>
                        <tr><td>1.3</td><td>Bảo hiểm thất nghiệp (1%)</td><td style={{ textAlign: 'right', color: '#dc2626' }}>{formatVND(viewSlip.khautru_bhtn)}</td></tr>
                        <tr><td>2</td><td>Thuế Thu Nhập Cá Nhân</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.khautru_thue)}</td></tr>
                        <tr><td>3</td><td>Tạm Ứng</td><td style={{ textAlign: 'right' }}>{formatVND(viewSlip.khautru_tamung)}</td></tr>
                      </tbody>
                      <tfoot><tr><td colSpan="2"><strong>Tổng Khấu Trừ</strong></td><td style={{ textAlign: 'right', fontWeight: 700, color: '#dc2626' }}>{formatVND((parseFloat(viewSlip.khautru_bhxh) || 0) + (parseFloat(viewSlip.khautru_bhyt) || 0) + (parseFloat(viewSlip.khautru_bhtn) || 0) + (parseFloat(viewSlip.khautru_thue) || 0) + (parseFloat(viewSlip.khautru_tamung) || 0))}</td></tr></tfoot>
                    </table>
                  </div>
                </div>

                {/* TỔNG THỰC LÃNH */}
                <div style={{ background: '#f0f9ff', border: '2px solid var(--primary)', borderRadius: '8px', padding: '12px 20px', marginTop: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '13px', color: '#555' }}>Tổng Số Tiền Lương Thực Nhận</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--primary)' }}>{formatVND(viewSlip.thuclanh)}</div>
                </div>

                {/* Chữ ký */}
                <div className="doc-signatures" style={{ marginTop: '24px' }}>
                  <div className="doc-sig-block">
                    <div className="doc-sig-title">Người lập phiếu</div>
                    <div className="doc-sig-note">(Ký và ghi rõ họ tên)</div>
                    {viewSlip.chuky_nguoilap ? (
                      <SignaturePad value={viewSlip.chuky_nguoilap} readOnly width={160} height={80} label="" subLabel="" />
                    ) : <div style={{ height: '80px' }}></div>}
                  </div>
                  <div className="doc-sig-block">
                    <div className="doc-sig-title">Người nhận tiền</div>
                    <div className="doc-sig-note">(Ký và ghi rõ họ tên)</div>
                    {viewSlip.chuky_nhanvien ? (
                      <SignaturePad value={viewSlip.chuky_nhanvien} readOnly width={160} height={80} label="" subLabel="" />
                    ) : <div style={{ height: '80px' }}></div>}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer"><button className="btn btn-secondary" onClick={() => setViewSlip(null)}>Đóng</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Luong;
