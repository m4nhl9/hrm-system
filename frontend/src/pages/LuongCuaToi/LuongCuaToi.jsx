import React, { useState, useEffect } from 'react';
import API from '../../api/axiosConfig';
import SignaturePad from '../../components/SignaturePad/SignaturePad';
import '../shared.css';

const LuongCuaToi = () => {
  const [kyCongs, setKyCongs] = useState([]);
  const [selectedKC, setSelectedKC] = useState(null);
  const [payslip, setPayslip] = useState(null);
  const [ktList, setKtList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showKTDetail, setShowKTDetail] = useState(null); // 'thuong' | 'phat' | null
  const [showSignModal, setShowSignModal] = useState(false);
  const [toast, setToast] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    const fetchKyCong = async () => {
      try {
        const res = await API.get('/luong/kycong');
        setKyCongs(res.data);
        if (res.data.length > 0) setSelectedKC(res.data[0].idkycong);
      } catch { }
      finally { setLoading(false); }
    };
    fetchKyCong();
  }, []);

  // Fetch payslip + khen thưởng/kỷ luật
  useEffect(() => {
    if (!selectedKC || !user.manv) return;
    const fetchAll = async () => {
      try {
        const [luongRes, ktRes] = await Promise.all([
          API.get(`/luong/${selectedKC}`),
          API.get('/khen-thuong-ky-luat/my'),
        ]);
        const myData = luongRes.data.find(bl => bl.manv === user.manv);
        setPayslip(myData || null);
        // Lọc khen thưởng theo tháng kỳ lương
        const kc = kyCongs.find(k => k.idkycong === selectedKC);
        if (kc) {
          const filtered = ktRes.data.filter(kt => {
            const d = new Date(kt.ngay);
            return d.getMonth() + 1 === kc.thang && d.getFullYear() === kc.nam;
          });
          setKtList(filtered);
        } else {
          setKtList(ktRes.data);
        }
      } catch { }
    };
    fetchAll();
  }, [selectedKC, user.manv, kyCongs]);

  const formatCurrency = (num) => {
    if (!num && num !== 0) return '—';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  // Tính thưởng/phạt
  const thuongList = ktList.filter(kt => kt.loai === 1 || kt.loai === 'Khen thưởng');
  const phatList = ktList.filter(kt => kt.loai === 2 || kt.loai === 'Kỷ luật');
  const tongThuong = thuongList.reduce((s, kt) => s + (parseFloat(kt.sotien) || 0), 0);
  const tongPhat = phatList.reduce((s, kt) => s + (parseFloat(kt.sotien) || 0), 0);

  const handleSignPayslip = async (signature) => {
    if (!payslip) return;
    try {
      await API.patch(`/luong/${payslip.id}/sign`, { chuky_nhanvien: signature });
      showToast('Đã xác nhận phiếu lương');
      setShowSignModal(false);
      // Reload
      const res = await API.get(`/luong/${selectedKC}`);
      const myData = res.data.find(bl => bl.manv === user.manv);
      setPayslip(myData || null);
    } catch { showToast('Lỗi xác nhận', 'error'); }
  };

  const selectedKCInfo = kyCongs.find(k => k.idkycong === selectedKC);

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* Chọn kỳ lương */}
      <div className="page-actions">
        <select className="btn btn-secondary" value={selectedKC || ''} onChange={e => setSelectedKC(parseInt(e.target.value))}>
          {kyCongs.length === 0 && <option value="">Chưa có kỳ lương</option>}
          {kyCongs.map(kc => <option key={kc.idkycong} value={kc.idkycong}>Tháng {kc.thang}/{kc.nam}</option>)}
        </select>
      </div>

      {!payslip ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--outline)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '64px', display: 'block', marginBottom: '16px', opacity: 0.4 }}>account_balance_wallet</span>
          <h3 style={{ color: 'var(--on-surface)', marginBottom: '8px' }}>Chưa có dữ liệu lương</h3>
          <p style={{ fontSize: '14px', color: 'var(--on-surface-variant)' }}>Phiếu lương sẽ xuất hiện ở đây sau khi phòng nhân sự tính lương.</p>
        </div>
      ) : (
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          {/* === LƯƠNG THỰC NHẬN === */}
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, #1a237e 100%)',
            borderRadius: 'var(--radius-xl)', padding: '28px 24px', textAlign: 'center', color: '#fff', marginBottom: '16px',
            boxShadow: '0 8px 32px rgba(63,81,181,0.3)'
          }}>
            <div style={{ fontSize: '11px', opacity: 0.85, marginBottom: '4px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', verticalAlign: 'middle', marginRight: '4px' }}>payments</span>
              Lương thực nhận — Tháng {selectedKCInfo?.thang}/{selectedKCInfo?.nam}
            </div>
            <div style={{ fontSize: '36px', fontWeight: 700 }}>{formatCurrency(payslip.thuclanh)}</div>
            <div style={{ fontSize: '11px', opacity: 0.7, marginTop: '4px' }}>
              {payslip.ngaycong} ngày công{payslip.chuky_nhanvien ? ' • Đã xác nhận ✓' : ''}
            </div>
          </div>

          {/* === CHI TIẾT PHIẾU LƯƠNG === */}
          <div style={{ background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--outline-variant)', overflow: 'hidden', marginBottom: '16px' }}>
            {/* THU NHẬP */}
            <Section title="KHOẢN NHẬN" color="var(--success)" icon="add_circle">
              <Row label="Lương cơ bản (theo ngày công)" value={formatCurrency((payslip.thuclanh || 0) + (payslip.khautru_bhxh || 0) + (payslip.khautru_bhyt || 0) + (payslip.khautru_bhtn || 0) - (payslip.phucap || 0) + (payslip.ungluong || 0))} />
              <Row label="Ngày công thực tế" value={`${payslip.ngaycong || 0} ngày`} />
              {payslip.luongphep > 0 && <Row label="Lương ngày phép" value={formatCurrency(payslip.luongphep)} />}
              {payslip.phucap > 0 && (
                <Row label="Tổng phụ cấp" value={formatCurrency(payslip.phucap)} sub={[
                  payslip.phucap_trachnhiem > 0 && `Trách nhiệm: ${formatCurrency(payslip.phucap_trachnhiem)}`,
                  payslip.phucap_antrua > 0 && `Ăn trưa: ${formatCurrency(payslip.phucap_antrua)}`,
                  payslip.phucap_dienthoai > 0 && `Điện thoại: ${formatCurrency(payslip.phucap_dienthoai)}`,
                  payslip.phucap_xangxe > 0 && `Xăng xe: ${formatCurrency(payslip.phucap_xangxe)}`,
                  payslip.phucap_nhao > 0 && `Nhà ở: ${formatCurrency(payslip.phucap_nhao)}`,
                  payslip.phucap_nuoicon > 0 && `Nuôi con: ${formatCurrency(payslip.phucap_nuoicon)}`,
                ].filter(Boolean)} />
              )}
              {/* THƯỞNG — click để xem chi tiết */}
              {tongThuong > 0 && (
                <Row
                  label={<span style={{ cursor: 'pointer', color: 'var(--success)', textDecoration: 'underline dotted' }} onClick={() => setShowKTDetail('thuong')}>
                    <span className="material-symbols-outlined" style={{ fontSize: '14px', verticalAlign: 'middle', marginRight: '4px' }}>emoji_events</span>
                    Thưởng ({thuongList.length} phiếu) ↗
                  </span>}
                  value={<span style={{ color: 'var(--success)', fontWeight: 700 }}>+{formatCurrency(tongThuong)}</span>}
                />
              )}
            </Section>

            {/* KHẤU TRỪ */}
            <Section title="KHOẢN TRỪ" color="var(--error)" icon="remove_circle">
              {payslip.khautru_bhxh > 0 && <Row label="BHXH (8%)" value={formatCurrency(payslip.khautru_bhxh)} negative />}
              {payslip.khautru_bhyt > 0 && <Row label="BHYT (1.5%)" value={formatCurrency(payslip.khautru_bhyt)} negative />}
              {payslip.khautru_bhtn > 0 && <Row label="BHTN (1%)" value={formatCurrency(payslip.khautru_bhtn)} negative />}
              {payslip.khautru_thue > 0 && <Row label="Thuế TNCN" value={formatCurrency(payslip.khautru_thue)} negative />}
              {payslip.ungluong > 0 && <Row label="Tạm ứng" value={formatCurrency(payslip.ungluong)} negative />}
              {/* PHẠT — click để xem chi tiết */}
              {tongPhat > 0 && (
                <Row
                  label={<span style={{ cursor: 'pointer', color: 'var(--error)', textDecoration: 'underline dotted' }} onClick={() => setShowKTDetail('phat')}>
                    <span className="material-symbols-outlined" style={{ fontSize: '14px', verticalAlign: 'middle', marginRight: '4px' }}>gavel</span>
                    Kỷ luật ({phatList.length} phiếu) ↗
                  </span>}
                  value={<span style={{ color: 'var(--error)', fontWeight: 700 }}>-{formatCurrency(tongPhat)}</span>}
                />
              )}
            </Section>

            {/* TỔNG KẾT */}
            <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface-container-low)' }}>
              <span style={{ fontWeight: 700, fontSize: '14px' }}>THỰC NHẬN</span>
              <span style={{ fontWeight: 700, fontSize: '22px', color: 'var(--primary)' }}>{formatCurrency(payslip.thuclanh)}</span>
            </div>
          </div>

          {/* === CHỮ KÝ === */}
          <div style={{ background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--outline-variant)', overflow: 'hidden', marginBottom: '16px' }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--outline-variant)', background: 'var(--surface-container-low)' }}>
              <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: 'var(--on-surface)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px', verticalAlign: 'middle', marginRight: '6px' }}>draw</span>
                Xác nhận phiếu lương
              </h4>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '16px 20px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--on-surface-variant)', marginBottom: '8px', textTransform: 'uppercase' }}>Người lập phiếu</div>
                {payslip.chuky_nguoilap ? (
                  <img src={payslip.chuky_nguoilap} alt="Chữ ký người lập" style={{ maxWidth: '160px', maxHeight: '80px', border: '1px solid var(--outline-variant)', borderRadius: '8px' }} />
                ) : (
                  <div style={{ padding: '20px', color: 'var(--outline)', fontSize: '12px' }}>Chưa ký</div>
                )}
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--on-surface-variant)', marginBottom: '8px', textTransform: 'uppercase' }}>Nhân viên xác nhận</div>
                {payslip.chuky_nhanvien ? (
                  <img src={payslip.chuky_nhanvien} alt="Chữ ký NV" style={{ maxWidth: '160px', maxHeight: '80px', border: '1px solid var(--outline-variant)', borderRadius: '8px' }} />
                ) : (
                  <button className="btn btn-primary" onClick={() => setShowSignModal(true)} style={{ fontSize: '13px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>draw</span> Ký xác nhận
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL: Chi tiết thưởng/phạt === */}
      {showKTDetail && (
        <div className="modal-overlay" onClick={() => setShowKTDetail(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h2>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>
                  {showKTDetail === 'thuong' ? 'emoji_events' : 'gavel'}
                </span>
                Chi tiết {showKTDetail === 'thuong' ? 'Khen thưởng' : 'Kỷ luật'}
              </h2>
              <button className="modal-close" onClick={() => setShowKTDetail(null)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="modal-body">
              {(showKTDetail === 'thuong' ? thuongList : phatList).map(kt => (
                <div key={kt.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--outline-variant)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '14px' }}>{kt.soquyetdinh}</strong>
                    <span style={{ fontWeight: 700, color: showKTDetail === 'thuong' ? 'var(--success)' : 'var(--error)', fontSize: '15px' }}>
                      {showKTDetail === 'thuong' ? '+' : '-'}{formatCurrency(kt.sotien)}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)' }}>{kt.lydo}</div>
                  <div style={{ fontSize: '11px', color: 'var(--outline)', marginTop: '4px' }}>
                    {kt.ngay ? new Date(kt.ngay).toLocaleDateString('vi-VN') : ''}
                  </div>
                </div>
              ))}
              {(showKTDetail === 'thuong' ? thuongList : phatList).length === 0 && (
                <p style={{ textAlign: 'center', color: 'var(--outline)', padding: '20px' }}>Không có dữ liệu</p>
              )}
            </div>
            <div className="modal-footer">
              <div style={{ flex: 1, fontWeight: 700, fontSize: '16px', color: showKTDetail === 'thuong' ? 'var(--success)' : 'var(--error)' }}>
                Tổng: {showKTDetail === 'thuong' ? '+' : '-'}{formatCurrency(showKTDetail === 'thuong' ? tongThuong : tongPhat)}
              </div>
              <button className="btn btn-secondary" onClick={() => setShowKTDetail(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL: Ký xác nhận === */}
      {showSignModal && (
        <div className="modal-overlay" onClick={() => setShowSignModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{ fontSize: '20px', marginRight: '6px' }}>draw</span>Xác nhận phiếu lương</h2>
              <button className="modal-close" onClick={() => setShowSignModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '14px', color: 'var(--on-surface-variant)', marginBottom: '16px' }}>
                Tôi xác nhận đã nhận đủ lương tháng {selectedKCInfo?.thang}/{selectedKCInfo?.nam}: <strong style={{ color: 'var(--primary)' }}>{formatCurrency(payslip?.thuclanh)}</strong>
              </p>
              <SignaturePad
                label={user.hoten || 'Nhân viên'}
                subLabel="Ký xác nhận"
                onSave={handleSignPayslip}
                width={360} height={160}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// === Sub-components ===
const Section = ({ title, color, icon, children }) => (
  <div style={{ borderBottom: '1px solid var(--outline-variant)' }}>
    <div style={{ padding: '10px 20px', background: color === 'var(--success)' ? 'rgba(16,185,129,0.04)' : 'rgba(186,26,26,0.04)' }}>
      <div style={{ fontSize: '11px', fontWeight: 700, color, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{icon}</span>{title}
      </div>
      {children}
    </div>
  </div>
);

const Row = ({ label, value, negative, sub }) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: '14px' }}>
      <span style={{ color: 'var(--on-surface-variant)' }}>{label}</span>
      <span style={{ fontWeight: 600, color: negative ? 'var(--error)' : 'var(--on-surface)' }}>{value}</span>
    </div>
    {sub && sub.length > 0 && (
      <div style={{ paddingLeft: '12px', marginBottom: '4px' }}>
        {sub.map((s, i) => <div key={i} style={{ fontSize: '12px', color: 'var(--outline)', padding: '1px 0' }}>· {s}</div>)}
      </div>
    )}
  </div>
);

export default LuongCuaToi;
