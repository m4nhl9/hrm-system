import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const HomThu = () => {
  const [activeTab, setActiveTab] = useState('inbox');
  const [inbox, setInbox] = useState([]);
  const [sent, setSent] = useState([]);
  const [receivers, setReceivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ receiver_id: '', subject: '', content: '' });

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  const fetchData = useCallback(async () => {
    try {
      const [inRes, sentRes, recvRes] = await Promise.all([
        API.get('/mailbox/inbox'), API.get('/mailbox/sent'), API.get('/mailbox/receivers')
      ]);
      setInbox(inRes.data); setSent(sentRes.data); setReceivers(recvRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.receiver_id || !form.subject) { showToast('Vui lòng chọn người nhận và nhập tiêu đề', 'error'); return; }
    try {
      await API.post('/mailbox/send', form);
      showToast('Gửi thư thành công');
      setShowCompose(false); setForm({ receiver_id: '', subject: '', content: '' }); fetchData();
    } catch (err) { showToast(err.response?.data?.message || 'Lỗi gửi thư', 'error'); }
  };

  const handleRead = async (mail) => {
    if (!mail.is_read) {
      await API.put(`/mailbox/read/${mail.id}`).catch(() => {});
      fetchData();
    }
    setShowDetail(mail);
  };

  const handleMarkAllRead = async () => {
    try { await API.put('/mailbox/read-all'); showToast('Đã đánh dấu tất cả đã đọc'); fetchData(); }
    catch { showToast('Lỗi', 'error'); }
  };

  const unreadCount = inbox.filter(m => !m.is_read).length;
  const currentList = activeTab === 'inbox' ? inbox : sent;

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-actions" style={{ gap: '8px', justifyContent: 'flex-start' }}>
        <button className={`btn ${activeTab === 'inbox' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('inbox')}>
          <span className="material-symbols-outlined" style={{fontSize:'18px'}}>inbox</span> Hòm thư đến
          {unreadCount > 0 && <span style={{ background: 'var(--error)', color: 'var(--on-error)', borderRadius: '10px', padding: '2px 8px', fontSize: '11px', marginLeft: '6px', fontWeight: 700 }}>{unreadCount}</span>}
        </button>
        <button className={`btn ${activeTab === 'sent' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('sent')}>
          <span className="material-symbols-outlined" style={{fontSize:'18px'}}>outbox</span> Đã gửi
        </button>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          {activeTab === 'inbox' && unreadCount > 0 && (
            <button className="btn btn-secondary" onClick={handleMarkAllRead}>
              <span className="material-symbols-outlined" style={{fontSize:'18px'}}>done_all</span> Đánh dấu tất cả đã đọc
            </button>
          )}
          <button className="btn btn-primary" onClick={() => setShowCompose(true)}>
            <span className="material-symbols-outlined" style={{fontSize:'18px'}}>edit</span> Soạn thư
          </button>
        </div>
      </div>

      <div className="data-table-wrapper">
        <div className="table-container">
          <table className="data-table">
            <thead><tr>
              {activeTab === 'inbox' ? <th>Từ</th> : <th>Đến</th>}
              <th>Tiêu đề</th><th>Loại</th><th>Thời gian</th><th>Trạng thái</th>
            </tr></thead>
            <tbody>
              {currentList.length === 0 ? (
                <tr><td colSpan="5"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">mail</span>Không có thư</div></td></tr>
              ) : currentList.map(mail => (
                <tr key={mail.id} onClick={() => handleRead(mail)} style={{ cursor: 'pointer', fontWeight: activeTab === 'inbox' && !mail.is_read ? 700 : 400, background: activeTab === 'inbox' && !mail.is_read ? 'var(--primary-fixed)' : 'transparent' }}>
                  <td>{activeTab === 'inbox' ? (mail.sender_name || mail.sender_username) : (mail.receiver_name || mail.receiver_username)}</td>
                  <td>{mail.subject}</td>
                  <td>{mail.related_type && mail.related_type !== 'GENERAL'
                    ? <span className="badge badge-info">{mail.related_type.replace('_', ' ')}</span>
                    : <span className="badge badge-neutral">Thường</span>}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>{mail.sent_at ? new Date(mail.sent_at).toLocaleString('vi-VN') : '—'}</td>
                  <td>{activeTab === 'inbox' ? (mail.is_read ? <span className="badge badge-neutral">Đã đọc</span> : <span className="badge badge-success">Mới</span>) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chi tiết thư */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>{showDetail.subject}</h2>
              <button className="modal-close" onClick={() => setShowDetail(null)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--on-surface-variant)', marginBottom: '16px' }}>
                <span>Từ: <strong style={{ color: 'var(--on-surface)' }}>{showDetail.sender_name || showDetail.sender_username}</strong></span>
                <span>{showDetail.sent_at ? new Date(showDetail.sent_at).toLocaleString('vi-VN') : ''}</span>
              </div>
              {showDetail.related_type && showDetail.related_type !== 'GENERAL' && (
                <div style={{ marginBottom: '12px' }}><span className="badge badge-info">{showDetail.related_type}</span> {showDetail.related_id && <span className="badge badge-neutral">#{showDetail.related_id}</span>}</div>
              )}
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: '14px', color: 'var(--on-surface)' }}>{showDetail.content || '(Không có nội dung)'}</div>
            </div>
            <div className="modal-footer"><button className="btn btn-secondary" onClick={() => setShowDetail(null)}>Đóng</button></div>
          </div>
        </div>
      )}

      {/* Soạn thư */}
      {showCompose && (
        <div className="modal-overlay" onClick={() => setShowCompose(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Soạn thư mới</h2>
              <button className="modal-close" onClick={() => setShowCompose(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleSend}><div className="modal-body">
              <div className="form-group"><label>Người nhận *</label>
                <select value={form.receiver_id} onChange={e => setForm({ ...form, receiver_id: e.target.value })} required>
                  <option value="">-- Chọn người nhận --</option>
                  {receivers.map(r => <option key={r.iduser} value={r.iduser}>{r.hoten || r.username}{r.tencty ? ` (${r.tencty})` : ''}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Tiêu đề *</label>
                <input type="text" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required placeholder="Nhập tiêu đề..." />
              </div>
              <div className="form-group"><label>Nội dung</label>
                <textarea rows="6" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Nhập nội dung thư..." />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowCompose(false)}>Hủy</button>
              <button type="submit" className="btn btn-primary">
                <span className="material-symbols-outlined" style={{fontSize:'18px'}}>send</span> Gửi
              </button>
            </div></form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomThu;
