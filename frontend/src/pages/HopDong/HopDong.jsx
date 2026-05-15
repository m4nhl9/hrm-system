import React, { useState, useEffect, useCallback, useRef } from 'react';
import API from '../../api/axiosConfig';
import '../shared.css';

const HopDong = () => {
  const [contracts, setContracts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({
    sohd: '', ngayky: '', ngaybatdau: '', ngayketthuc: '', lanky: 1,
    noidung: '', hesoluong: 1.0, luongcoban: '', manv: '',
  });
  const tableContainerRef = useRef(null);
  const wrapperRef = useRef(null);

  // Scroll detection cho table
  useEffect(() => {
    const container = tableContainerRef.current;
    const wrapper = wrapperRef.current;
    if (!container || !wrapper) return;

    const checkScroll = () => {
      const hasScroll = container.scrollWidth > container.clientWidth;
      const isAtEnd = container.scrollLeft + container.clientWidth >= container.scrollWidth - 5;
      wrapper.classList.toggle('has-scroll', hasScroll && !isAtEnd);
      wrapper.classList.toggle('scrolled-end', isAtEnd);
    };

    checkScroll();
    container.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);
    return () => {
      container.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [contracts]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const [hdRes, nvRes] = await Promise.all([
        API.get('/hopdong'),
        API.get('/nhanvien'),
      ]);
      setContracts(hdRes.data);
      setEmployees(nvRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const resetForm = () => setForm({ sohd: '', ngayky: '', ngaybatdau: '', ngayketthuc: '', lanky: 1, noidung: '', hesoluong: 1.0, luongcoban: '', manv: '' });

  const openCreate = () => { resetForm(); setEditingId(null); setShowModal(true); };
  const openEdit = (hd) => {
    setForm({
      sohd: hd.sohd, ngayky: hd.ngayky?.split('T')[0] || '',
      ngaybatdau: hd.ngaybatdau?.split('T')[0] || '',
      ngayketthuc: hd.ngayketthuc?.split('T')[0] || '',
      lanky: hd.lanky || 1, noidung: hd.noidung || '',
      hesoluong: hd.hesoluong || 1.0, luongcoban: hd.luongcoban || '', manv: hd.manv,
    });
    setEditingId(hd.sohd);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.put(`/hopdong/${editingId}`, form);
        showToast('Cập nhật hợp đồng thành công');
      } else {
        await API.post('/hopdong', form);
        showToast('Tạo hợp đồng thành công');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Có lỗi xảy ra', 'error');
    }
  };

  const handleDelete = async (sohd) => {
    if (!window.confirm(`Xóa hợp đồng "${sohd}"?`)) return;
    try {
      await API.delete(`/hopdong/${sohd}`);
      showToast('Xóa thành công');
      fetchData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Không thể xóa', 'error');
    }
  };

  const formatCurrency = (num) => {
    if (!num) return '—';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  const isExpired = (date) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-actions">
        <div></div>
        <button className="btn btn-primary" onClick={openCreate} id="btn-add-hopdong"><span className="material-symbols-outlined" style={{fontSize:'18px'}}>add</span> Tạo hợp đồng</button>
      </div>

      <div className="data-table-wrapper" ref={wrapperRef}>
        <div className="table-container" ref={tableContainerRef}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Số HĐ</th>
                <th>Nhân viên</th>
                <th>Ngày ký</th>
                <th>Bắt đầu</th>
                <th>Kết thúc</th>
                <th>Lần ký</th>
                <th>Lương cơ bản</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {contracts.length === 0 ? (
                <tr><td colSpan="9"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">description</span>Chưa có hợp đồng</div></td></tr>
              ) : contracts.map(hd => (
                <tr key={hd.sohd}>
                  <td><span className="badge badge-info">{hd.sohd}</span></td>
                  <td><strong>{hd.hoten}</strong></td>
                  <td>{hd.ngayky ? new Date(hd.ngayky).toLocaleDateString('vi-VN') : '—'}</td>
                  <td>{hd.ngaybatdau ? new Date(hd.ngaybatdau).toLocaleDateString('vi-VN') : '—'}</td>
                  <td>{hd.ngayketthuc ? new Date(hd.ngayketthuc).toLocaleDateString('vi-VN') : '—'}</td>
                  <td>{hd.lanky}</td>
                  <td>{formatCurrency(hd.luongcoban)}</td>
                  <td>
                    {isExpired(hd.ngayketthuc) ? (
                      <span className="badge badge-danger">Hết hạn</span>
                    ) : (
                      <span className="badge badge-success">Hiệu lực</span>
                    )}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon" onClick={() => openEdit(hd)} title="Chỉnh sửa"><span className="material-symbols-outlined" style={{fontSize:'20px'}}>edit</span></button>
                      <button className="btn-icon" onClick={() => handleDelete(hd.sohd)} title="Xóa" style={{color:'var(--error)'}}><span className="material-symbols-outlined" style={{fontSize:'20px'}}>delete</span></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Sửa hợp đồng' : 'Tạo hợp đồng mới'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Số hợp đồng *</label>
                    <input type="text" value={form.sohd} onChange={e => setForm({ ...form, sohd: e.target.value })} required disabled={!!editingId} />
                  </div>
                  <div className="form-group">
                    <label>Nhân viên *</label>
                    <select value={form.manv} onChange={e => setForm({ ...form, manv: e.target.value })} required disabled={!!editingId}>
                      <option value="">-- Chọn --</option>
                      {employees.map(nv => <option key={nv.manv} value={nv.manv}>{nv.hoten}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Ngày ký</label>
                    <input type="date" value={form.ngayky} onChange={e => setForm({ ...form, ngayky: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Lần ký</label>
                    <input type="number" value={form.lanky} onChange={e => setForm({ ...form, lanky: e.target.value })} min="1" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Ngày bắt đầu</label>
                    <input type="date" value={form.ngaybatdau} onChange={e => setForm({ ...form, ngaybatdau: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Ngày kết thúc</label>
                    <input type="date" value={form.ngayketthuc} onChange={e => setForm({ ...form, ngayketthuc: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Hệ số lương</label>
                    <input type="number" step="0.01" value={form.hesoluong} onChange={e => setForm({ ...form, hesoluong: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Lương cơ bản (VNĐ) *</label>
                    <input type="number" value={form.luongcoban} onChange={e => setForm({ ...form, luongcoban: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Nội dung</label>
                  <textarea rows="3" value={form.noidung} onChange={e => setForm({ ...form, noidung: e.target.value })} style={{ resize: 'vertical' }}></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Cập nhật' : 'Tạo mới'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HopDong;
