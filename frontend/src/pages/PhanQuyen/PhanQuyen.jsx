import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const PhanQuyen = () => {
  const [users, setUsers] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const [usersRes, catalogRes] = await Promise.all([
        API.get('/permission/users'),
        API.get('/permission/catalog')
      ]);
      setUsers(usersRes.data);
      setCatalog(catalogRes.data);
    } catch {
      showToast('Lỗi tải dữ liệu phân quyền', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setSelectedPerms(user.permissions.map(p => p.codeperm));
  };

  const handleTogglePerm = (codeperm) => {
    setSelectedPerms(prev =>
      prev.includes(codeperm)
        ? prev.filter(p => p !== codeperm)
        : [...prev, codeperm]
    );
  };

  const handleSelectAll = (group) => {
    const groupPerms = catalog.filter(p => p.nhomperm === group).map(p => p.codeperm);
    const allSelected = groupPerms.every(p => selectedPerms.includes(p));
    if (allSelected) {
      setSelectedPerms(prev => prev.filter(p => !groupPerms.includes(p)));
    } else {
      setSelectedPerms(prev => [...new Set([...prev, ...groupPerms])]);
    }
  };

  const handleSave = async () => {
    if (!selectedUser) return;
    setSaving(true);
    try {
      await API.put(`/permission/user/${selectedUser.iduser}`, { permissions: selectedPerms });
      showToast(`Đã cập nhật quyền cho ${selectedUser.hoten || selectedUser.username}`);
      // Refresh
      const res = await API.get('/permission/users');
      setUsers(res.data);
      const updated = res.data.find(u => u.iduser === selectedUser.iduser);
      if (updated) setSelectedUser(updated);
    } catch {
      showToast('Lỗi khi lưu phân quyền', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Nhóm catalog theo NHOMPERM
  const groupedCatalog = {};
  catalog.forEach(p => {
    if (!groupedCatalog[p.nhomperm]) groupedCatalog[p.nhomperm] = [];
    groupedCatalog[p.nhomperm].push(p);
  });

  const groupIcons = {
    NHANSU: 'group',
    CHAMCONG: 'schedule',
    HOPDONG: 'description',
    LUONG: 'payments',
    BAOCAO: 'bar_chart',
    HETHONG: 'settings',
  };

  const groupLabels = {
    NHANSU: 'Nhân sự',
    CHAMCONG: 'Chấm công',
    HOPDONG: 'Hợp đồng',
    LUONG: 'Lương',
    BAOCAO: 'Báo cáo',
    HETHONG: 'Hệ thống',
  };

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px', minHeight: '70vh' }}>
        {/* Danh sách Users bên trái */}
        <div style={{ background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--outline-variant)', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--outline-variant)', background: 'var(--surface-container-low)' }}>
            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 600, color: 'var(--on-surface)' }}>
              <span className="material-symbols-outlined" style={{fontSize:'20px',verticalAlign:'middle',marginRight:'8px'}}>key</span>
              Danh sách tài khoản
            </h3>
          </div>
          <div style={{ maxHeight: '65vh', overflowY: 'auto' }}>
            {users.map(u => (
              <div
                key={u.iduser}
                onClick={() => handleSelectUser(u)}
                style={{
                  padding: '12px 20px',
                  cursor: 'pointer',
                  borderBottom: '1px solid var(--outline-variant)',
                  background: selectedUser?.iduser === u.iduser ? 'var(--primary-fixed)' : 'transparent',
                  transition: 'background 0.2s'
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--on-surface)' }}>{u.hoten || u.username}</div>
                <div style={{ fontSize: '12px', color: 'var(--on-surface-variant)', display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                  <span>@{u.username}</span>
                  <span className={`badge ${u.role === 'ADMIN' ? 'badge-info' : 'badge-success'}`} style={{ fontSize: '10px' }}>
                    {u.role}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--outline)', marginTop: '2px' }}>
                  {u.permissions?.length || 0} quyền
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ma trận quyền bên phải */}
        <div style={{ background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--outline-variant)', overflow: 'hidden' }}>
          {!selectedUser ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--outline)' }}>
              <div style={{ textAlign: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '64px', display: 'block', marginBottom: '12px', opacity: 0.4 }}>admin_panel_settings</span>
                <p style={{ color: 'var(--on-surface-variant)' }}>Chọn một tài khoản bên trái để phân quyền</p>
              </div>
            </div>
          ) : (
            <>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface-container-low)' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 600, color: 'var(--on-surface)' }}>
                    Quyền hạn: <strong style={{ color: 'var(--primary)' }}>{selectedUser.hoten || selectedUser.username}</strong>
                  </h3>
                  {selectedUser.role === 'ADMIN' && (
                    <span style={{ fontSize: '12px', color: 'var(--success)' }}>
                      <span className="material-symbols-outlined" style={{fontSize:'14px',verticalAlign:'middle'}}>bolt</span> Super Admin — mặc định có tất cả quyền
                    </span>
                  )}
                </div>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving || selectedUser.role === 'ADMIN'}>
                  <span className="material-symbols-outlined" style={{fontSize:'18px'}}>save</span>
                  {saving ? 'Đang lưu...' : 'Lưu phân quyền'}
                </button>
              </div>

              <div style={{ padding: '20px', maxHeight: '60vh', overflowY: 'auto' }}>
                {Object.entries(groupedCatalog).map(([group, perms]) => (
                  <div key={group} style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h4 style={{ margin: 0, fontSize: '14px', color: 'var(--on-surface-variant)', fontWeight: 600 }}>
                        <span className="material-symbols-outlined" style={{fontSize:'18px',verticalAlign:'middle',marginRight:'6px'}}>{groupIcons[group] || 'folder'}</span>
                        {groupLabels[group] || group}
                      </h4>
                      <button
                        className="btn btn-secondary"
                        style={{ fontSize: '11px', padding: '4px 10px' }}
                        onClick={() => handleSelectAll(group)}
                        disabled={selectedUser.role === 'ADMIN'}
                      >
                        Chọn tất cả
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '8px' }}>
                      {perms.map(p => {
                        const checked = selectedUser.role === 'ADMIN' || selectedPerms.includes(p.codeperm);
                        return (
                          <label
                            key={p.codeperm}
                            style={{
                              display: 'flex', alignItems: 'flex-start', gap: '10px',
                              padding: '10px 14px', borderRadius: 'var(--radius-md)',
                              background: checked ? 'var(--primary-fixed)' : 'var(--surface-container-low)',
                              border: `1px solid ${checked ? 'var(--primary)' : 'var(--outline-variant)'}`,
                              cursor: selectedUser.role === 'ADMIN' ? 'not-allowed' : 'pointer',
                              transition: 'all 0.2s',
                              opacity: selectedUser.role === 'ADMIN' ? 0.7 : 1,
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleTogglePerm(p.codeperm)}
                              disabled={selectedUser.role === 'ADMIN'}
                              style={{ marginTop: '2px', accentColor: 'var(--primary)' }}
                            />
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--on-surface)' }}>{p.tenperm}</div>
                              <div style={{ fontSize: '12px', color: 'var(--on-surface-variant)', marginTop: '2px' }}>{p.mota}</div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PhanQuyen;
