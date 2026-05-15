import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const NhatKy = () => {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const res = await API.get('/syslog');
      setLogs(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = logs.filter(l =>
    !filter || l.username?.toLowerCase().includes(filter.toLowerCase()) ||
    l.hanh_dong?.toLowerCase().includes(filter.toLowerCase()) ||
    l.bang_tac_dong?.toLowerCase().includes(filter.toLowerCase())
  );

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      <div className="page-actions">
        <input
          type="text" placeholder="Tìm theo user, hành động, bảng..."
          value={filter} onChange={e => setFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--outline-variant)', minWidth: '300px', fontFamily: 'var(--font-main)', fontSize: '14px', outline: 'none' }}
        />
        <span className="badge badge-info">Tổng: {total} bản ghi</span>
      </div>
      <div className="data-table-wrapper">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Tài khoản</th>
                <th>Hành động</th>
                <th>Bảng tác động</th>
                <th>Dữ liệu cũ</th>
                <th>Dữ liệu mới</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="6"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">history</span>Chưa có nhật ký</div></td></tr>
              ) : filtered.map(log => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{log.thoigian ? new Date(log.thoigian).toLocaleString('vi-VN') : '—'}</td>
                  <td><span className="badge badge-info">{log.username || 'System'}</span></td>
                  <td>{log.hanh_dong}</td>
                  <td><span className="badge badge-secondary">{log.bang_tac_dong}</span></td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }} title={log.dulieu_cu}>{log.dulieu_cu || '—'}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }} title={log.dulieu_moi}>{log.dulieu_moi || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default NhatKy;
