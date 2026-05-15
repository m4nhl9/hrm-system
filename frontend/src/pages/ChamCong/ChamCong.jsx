import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const ChamCong = () => {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [viewMode, setViewMode] = useState('detail'); // 'detail' or 'summary'
  const now = new Date();
  const [thang, setThang] = useState(now.getMonth() + 1);
  const [nam, setNam] = useState(now.getFullYear());

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [detailRes, summaryRes] = await Promise.all([
        API.get(`/chamcong?thang=${thang}&nam=${nam}`),
        API.get(`/chamcong/tonghop?thang=${thang}&nam=${nam}`),
      ]);
      setRecords(detailRes.data);
      setSummary(summaryRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, [thang, nam]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const formatTime = (time) => time ? time.slice(0, 5) : '—';

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* Filters */}
      <div className="page-actions">
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select className="btn btn-secondary" value={thang} onChange={e => setThang(parseInt(e.target.value))} id="select-thang">
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>
            ))}
          </select>
          <select className="btn btn-secondary" value={nam} onChange={e => setNam(parseInt(e.target.value))} id="select-nam">
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`btn ${viewMode === 'detail' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setViewMode('detail')}
          >
            <span className="material-symbols-outlined" style={{fontSize:'18px',verticalAlign:'middle',marginRight:'4px'}}>list_alt</span> Chi tiết
          </button>
          <button 
            className={`btn ${viewMode === 'summary' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setViewMode('summary')}
          >
            <span className="material-symbols-outlined" style={{fontSize:'18px',verticalAlign:'middle',marginRight:'4px'}}>bar_chart</span> Tổng hợp
          </button>
        </div>
      </div>

      {/* Detail View */}
      {viewMode === 'detail' && (
        <div className="data-table-wrapper">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th>Nhân viên</th>
                  <th>Phòng ban</th>
                  <th>Giờ vào</th>
                  <th>Giờ ra</th>
                  <th>Thiết bị</th>
                  <th>Ký hiệu</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan="7"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">schedule</span>Chưa có dữ liệu chấm công</div></td></tr>
                ) : records.map(r => (
                  <tr key={r.id}>
                    <td>{new Date(r.ngay).toLocaleDateString('vi-VN')}</td>
                    <td><strong>{r.hoten}</strong></td>
                    <td>{r.tenpb || '—'}</td>
                    <td><span className="badge badge-success">{formatTime(r.giovao)}</span></td>
                    <td>{r.giora ? <span className="badge badge-warning">{formatTime(r.giora)}</span> : <span className="badge badge-danger">Chưa ra</span>}</td>
                    <td>{r.thietbi || '—'}</td>
                    <td>
                      <span className={`badge ${r.kyhieu === 'X' ? 'badge-success' : r.kyhieu === 'P' ? 'badge-warning' : 'badge-danger'}`}>
                        {r.kyhieu}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Summary View */}
      {viewMode === 'summary' && (
        <div className="data-table-wrapper">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã NV</th>
                  <th>Họ tên</th>
                  <th>Phòng ban</th>
                  <th>Ngày công</th>
                  <th>Ngày phép</th>
                  <th>Ngày vắng</th>
                  <th>Tổng ngày</th>
                </tr>
              </thead>
              <tbody>
                {summary.length === 0 ? (
                  <tr><td colSpan="7"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">bar_chart</span>Chưa có dữ liệu</div></td></tr>
                ) : summary.map(s => (
                  <tr key={s.manv}>
                    <td><span className="badge badge-info">NV{String(s.manv).padStart(4, '0')}</span></td>
                    <td><strong>{s.hoten}</strong></td>
                    <td>{s.tenpb || '—'}</td>
                    <td><span className="badge badge-success">{s.ngay_cong}</span></td>
                    <td><span className="badge badge-warning">{s.ngay_phep}</span></td>
                    <td><span className="badge badge-danger">{s.ngay_vang}</span></td>
                    <td>{s.tong_ngay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChamCong;
