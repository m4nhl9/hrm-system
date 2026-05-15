import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const CaiDat = () => {
  const [activeTab, setActiveTab] = useState('config');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Config state
  const [configs, setConfigs] = useState([]);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configForm, setConfigForm] = useState({ key_config: '', value_config: '', description: '' });

  // Holiday state
  const [holidays, setHolidays] = useState([]);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);
  const [holidayForm, setHolidayForm] = useState({ tenle: '', ngay: '', thang: '', nam: new Date().getFullYear(), heso: 1.0 });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const [cfgRes, hlRes] = await Promise.all([
        API.get('/config').catch(() => ({ data: [] })),
        API.get('/ngayle').catch(() => ({ data: [] })),
      ]);
      setConfigs(cfgRes.data || []);
      setHolidays(hlRes.data || []);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Config handlers
  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      await API.post('/config', configForm);
      showToast('Lưu cấu hình thành công');
      setShowConfigModal(false);
      fetchData();
    } catch { showToast('Lỗi lưu cấu hình', 'error'); }
  };

  const handleDeleteConfig = async (id) => {
    if (!window.confirm('Xóa cấu hình này?')) return;
    try {
      await API.delete(`/config/${id}`);
      showToast('Xóa thành công');
      fetchData();
    } catch { showToast('Lỗi xóa', 'error'); }
  };

  // Holiday handlers
  const openCreateHoliday = () => {
    setHolidayForm({ tenle: '', ngay: '', thang: '', nam: new Date().getFullYear(), heso: 1.0 });
    setEditingHoliday(null);
    setShowHolidayModal(true);
  };

  const openEditHoliday = (h) => {
    setHolidayForm({ tenle: h.tenle, ngay: h.ngay?.split('T')[0] || '', thang: h.thang, nam: h.nam, heso: h.heso });
    setEditingHoliday(h.id);
    setShowHolidayModal(true);
  };

  const handleSaveHoliday = async (e) => {
    e.preventDefault();
    try {
      if (editingHoliday) {
        await API.put(`/ngayle/${editingHoliday}`, holidayForm);
        showToast('Cập nhật ngày lễ thành công');
      } else {
        await API.post('/ngayle', holidayForm);
        showToast('Thêm ngày lễ thành công');
      }
      setShowHolidayModal(false);
      fetchData();
    } catch { showToast('Lỗi lưu ngày lễ', 'error'); }
  };

  const handleDeleteHoliday = async (id) => {
    if (!window.confirm('Xóa ngày lễ này?')) return;
    try {
      await API.delete(`/ngayle/${id}`);
      showToast('Xóa thành công');
      fetchData();
    } catch { showToast('Lỗi xóa', 'error'); }
  };

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* Tab navigation */}
      <div className="page-actions" style={{ gap: '8px', justifyContent: 'flex-start' }}>
        <button className={`btn ${activeTab === 'config' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('config')}><span className="material-symbols-outlined" style={{fontSize:'18px'}}>settings</span> Cấu hình</button>
        <button className={`btn ${activeTab === 'ngayle' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('ngayle')}><span className="material-symbols-outlined" style={{fontSize:'18px'}}>celebration</span> Ngày lễ</button>
      </div>

      {/* Tab: Cấu hình */}
      {activeTab === 'config' && (
        <>
          <div className="page-actions">
            <div></div>
            <button className="btn btn-primary" onClick={() => { setConfigForm({ key_config: '', value_config: '', description: '' }); setShowConfigModal(true); }}><span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span> Thêm cấu hình</button>
          </div>
          <div className="data-table-wrapper">
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Key</th><th>Giá trị</th><th>Mô tả</th><th>Thao tác</th></tr></thead>
                <tbody>
                  {configs.length === 0 ? (
                    <tr><td colSpan="4"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">settings</span>Chưa có cấu hình</div></td></tr>
                  ) : configs.map(c => (
                    <tr key={c.id}>
                      <td><span className="badge badge-info">{c.key_config}</span></td>
                      <td><strong>{c.value_config}</strong></td>
                      <td>{c.description || '—'}</td>
                      <td>
                        <div className="table-actions">
                          <button className="btn-icon" onClick={() => { setConfigForm({ key_config: c.key_config, value_config: c.value_config, description: c.description || '' }); setShowConfigModal(true); }} title="Chỉnh sửa"><span className="material-symbols-outlined" style={{fontSize:'20px'}}>edit</span></button>
                          <button className="btn-icon" onClick={() => handleDeleteConfig(c.id)} title="Xóa" style={{color:'var(--error)'}}><span className="material-symbols-outlined" style={{fontSize:'20px'}}>delete</span></button>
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

      {/* Tab: Ngày lễ */}
      {activeTab === 'ngayle' && (
        <>
          <div className="page-actions">
            <div></div>
            <button className="btn btn-primary" onClick={openCreateHoliday}><span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span> Thêm ngày lễ</button>
          </div>
          <div className="data-table-wrapper">
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Tên lễ</th><th>Ngày</th><th>Tháng</th><th>Năm</th><th>Hệ số lương</th><th>Thao tác</th></tr></thead>
                <tbody>
                  {holidays.length === 0 ? (
                    <tr><td colSpan="6"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">celebration</span>Chưa có ngày lễ</div></td></tr>
                  ) : holidays.map(h => (
                    <tr key={h.id}>
                      <td><strong>{h.tenle}</strong></td>
                      <td>{h.ngay ? new Date(h.ngay).toLocaleDateString('vi-VN') : '—'}</td>
                      <td>{h.thang}</td>
                      <td>{h.nam}</td>
                      <td><span className="badge badge-success">x{h.heso}</span></td>
                      <td>
                        <div className="table-actions">
                          <button className="btn-icon" onClick={() => openEditHoliday(h)} title="Chỉnh sửa"><span className="material-symbols-outlined" style={{fontSize:'20px'}}>edit</span></button>
                          <button className="btn-icon" onClick={() => handleDeleteHoliday(h.id)} title="Xóa" style={{color:'var(--error)'}}><span className="material-symbols-outlined" style={{fontSize:'20px'}}>delete</span></button>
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

      {/* Config Modal */}
      {showConfigModal && (
        <div className="modal-overlay" onClick={() => setShowConfigModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><span className="material-symbols-outlined" style={{fontSize:'18px'}}>settings</span> Cấu hình hệ thống</h2>
              <button className="modal-close" onClick={() => setShowConfigModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleSaveConfig}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Key *</label>
                  <input type="text" value={configForm.key_config} onChange={e => setConfigForm({ ...configForm, key_config: e.target.value })} required placeholder="VD: OT_RATE" />
                </div>
                <div className="form-group">
                  <label>Giá trị *</label>
                  <input type="text" value={configForm.value_config} onChange={e => setConfigForm({ ...configForm, value_config: e.target.value })} required placeholder="VD: 1.5" />
                </div>
                <div className="form-group">
                  <label>Mô tả</label>
                  <textarea rows="2" value={configForm.description} onChange={e => setConfigForm({ ...configForm, description: e.target.value })} placeholder="VD: Hệ số lương tăng ca" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowConfigModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Holiday Modal */}
      {showHolidayModal && (
        <div className="modal-overlay" onClick={() => setShowHolidayModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingHoliday ? 'Sửa ngày lễ' : 'Thêm ngày lễ'}</h2>
              <button className="modal-close" onClick={() => setShowHolidayModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleSaveHoliday}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Tên ngày lễ *</label>
                  <input type="text" value={holidayForm.tenle} onChange={e => setHolidayForm({ ...holidayForm, tenle: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Ngày</label>
                    <input type="date" value={holidayForm.ngay} onChange={e => {
                      const d = new Date(e.target.value);
                      setHolidayForm({ ...holidayForm, ngay: e.target.value, thang: d.getMonth() + 1, nam: d.getFullYear() });
                    }} />
                  </div>
                  <div className="form-group">
                    <label>Hệ số lương</label>
                    <input type="number" step="0.1" value={holidayForm.heso} onChange={e => setHolidayForm({ ...holidayForm, heso: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowHolidayModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">{editingHoliday ? 'Cập nhật' : 'Thêm mới'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaiDat;
