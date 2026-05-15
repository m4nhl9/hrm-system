import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as faceapi from 'face-api.js';
import API from '../../api/axiosConfig';
import '../shared.css';
import './ChamCongCuaToi.css';

const ChamCongCuaToi = () => {
  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('calendar');

  // Face verification states
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraAction, setCameraAction] = useState(null); // 'checkin' | 'checkout'
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState(null); // 'success' | 'fail' | null
  const [storedDescriptor, setStoredDescriptor] = useState(null);

  // Refs
  const videoRef = useRef(null);
  const overlayRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

  // Determine button state
  // todayRecord = last record today. If null or has giora → show CHECK-IN, else show CHECK-OUT
  const canCheckIn = !todayRecord || !!todayRecord.giora;
  const canCheckOut = todayRecord && !todayRecord.giora;

  const fetchData = useCallback(async () => {
    if (!user.manv) return;
    setLoading(true);
    try {
      const [recRes, todayRes, logRes] = await Promise.all([
        API.get(`/chamcong/nhanvien/${user.manv}`, { params: { thang: month, nam: year } }),
        API.get(`/chamcong/today/${user.manv}`),
        API.get('/chamcong/attendance-log/my', { params: { thang: month, nam: year } })
      ]);
      setRecords(Array.isArray(recRes.data) ? recRes.data : []);
      setTodayRecord(todayRes.data);
      setAttendanceLogs(Array.isArray(logRes.data) ? logRes.data : []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [user.manv, month, year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ===== FACE VERIFICATION LOGIC =====

  const loadModels = async () => {
    if (modelsLoaded) return true;
    setModelsLoading(true);
    try {
      const MODEL_URL = '/models';
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      setModelsLoaded(true);
      setModelsLoading(false);
      return true;
    } catch (err) {
      console.error('Lỗi tải model:', err);
      showToast('Không thể tải model nhận diện khuôn mặt', 'error');
      setModelsLoading(false);
      return false;
    }
  };

  // Check face registration + open camera
  const startFaceVerification = async (action) => {
    // 1. Check if face is registered
    try {
      const faceRes = await API.get(`/face/${user.manv}`);
      const faceData = faceRes.data;
      if (!faceData || !faceData.face_descriptor) {
        showToast('⚠️ Bạn chưa đăng ký khuôn mặt. Vui lòng vào trang "Đăng ký khuôn mặt" để đăng ký trước.', 'error');
        return;
      }
      // Parse stored descriptor
      const descriptor = JSON.parse(faceData.face_descriptor);
      setStoredDescriptor(new Float32Array(descriptor));
    } catch {
      showToast('⚠️ Bạn chưa đăng ký khuôn mặt. Vui lòng đăng ký trước khi chấm công.', 'error');
      return;
    }
    // 2. Kiểm tra camera khả dụng (yêu cầu HTTPS hoặc localhost)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('⚠️ Camera không khả dụng. Trang web cần chạy trên HTTPS hoặc localhost để sử dụng camera.', 'error');
      return;
    }

    // 3. Load models
    const loaded = await loadModels();
    if (!loaded) return;

    // 4. Open camera
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setCameraAction(action);
      setFaceDetected(false);
      setVerifyStatus(null);
      setVerifying(false);
    } catch {
      showToast('Không thể mở camera. Hãy kiểm tra quyền truy cập.', 'error');
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setCameraOpen(false);
    setCameraAction(null);
    setFaceDetected(false);
    setVerifyStatus(null);
    setVerifying(false);
  };

  // Real-time face detection loop
  const startDetection = useCallback(async () => {
    const video = videoRef.current;
    const overlay = overlayRef.current;
    if (!video || !overlay || !modelsLoaded) return;

    const displaySize = { width: video.videoWidth, height: video.videoHeight };
    faceapi.matchDimensions(overlay, displaySize);

    const detect = async () => {
      if (!videoRef.current || !streamRef.current) return;

      const detections = await faceapi
        .detectAllFaces(video, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
        .withFaceLandmarks();

      const resized = faceapi.resizeResults(detections, displaySize);
      const ctx = overlay.getContext('2d');
      ctx.clearRect(0, 0, overlay.width, overlay.height);

      if (resized.length > 0) {
        setFaceDetected(true);
        resized.forEach(det => {
          const { x, y, width, height } = det.detection.box;
          const pad = 10;

          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 12;
          ctx.strokeRect(x - pad, y - pad, width + pad * 2, height + pad * 2);
          ctx.shadowBlur = 0;

          // Corner markers
          const cl = 20;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          // Top-left
          ctx.beginPath(); ctx.moveTo(x - pad, y - pad + cl); ctx.lineTo(x - pad, y - pad); ctx.lineTo(x - pad + cl, y - pad); ctx.stroke();
          // Top-right
          ctx.beginPath(); ctx.moveTo(x + width + pad - cl, y - pad); ctx.lineTo(x + width + pad, y - pad); ctx.lineTo(x + width + pad, y - pad + cl); ctx.stroke();
          // Bottom-left
          ctx.beginPath(); ctx.moveTo(x - pad, y + height + pad - cl); ctx.lineTo(x - pad, y + height + pad); ctx.lineTo(x - pad + cl, y + height + pad); ctx.stroke();
          // Bottom-right
          ctx.beginPath(); ctx.moveTo(x + width + pad - cl, y + height + pad); ctx.lineTo(x + width + pad, y + height + pad); ctx.lineTo(x + width + pad, y + height + pad - cl); ctx.stroke();
        });
      } else {
        setFaceDetected(false);
      }

      animFrameRef.current = requestAnimationFrame(detect);
    };
    detect();
  }, [modelsLoaded]);

  // Assign stream to video when modal opens
  useEffect(() => {
    if (cameraOpen && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOpen]);

  useEffect(() => {
    if (cameraOpen && modelsLoaded && videoRef.current) {
      const video = videoRef.current;
      const handlePlay = () => startDetection();
      video.addEventListener('playing', handlePlay);
      return () => video.removeEventListener('playing', handlePlay);
    }
  }, [cameraOpen, modelsLoaded, startDetection]);

  // Verify face and perform action
  const verifyAndAction = async () => {
    if (!storedDescriptor) return;
    setVerifying(true);

    try {
      const video = videoRef.current;
      const detection = await faceapi
        .detectSingleFace(video, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        showToast('Không phát hiện khuôn mặt. Hãy thử lại.', 'error');
        setVerifying(false);
        return;
      }

      // Compare descriptors (euclidean distance)
      const distance = faceapi.euclideanDistance(detection.descriptor, storedDescriptor);
      const THRESHOLD = 0.6; // Standard threshold for face-api.js

      if (distance < THRESHOLD) {
        // MATCH → Proceed
        setVerifyStatus('success');

        // Stop detection
        if (animFrameRef.current) {
          cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = null;
        }

        // Wait a moment for visual feedback then perform action
        setTimeout(async () => {
          if (cameraAction === 'checkin') {
            await performCheckIn();
          } else if (cameraAction === 'checkout') {
            await performCheckOut();
          }
          closeCamera();
        }, 1200);
      } else {
        // NO MATCH
        setVerifyStatus('fail');
        showToast(`❌ Khuôn mặt không khớp! (độ lệch: ${(distance * 100).toFixed(0)}%)`, 'error');
        setTimeout(() => setVerifyStatus(null), 2000);
        setVerifying(false);
      }
    } catch (err) {
      console.error('Verify error:', err);
      showToast('Lỗi xác minh khuôn mặt', 'error');
      setVerifying(false);
    }
  };

  // Perform check-in
  const performCheckIn = async () => {
    setActionLoading(true);
    try {
      let location = {};
      if (navigator.geolocation) {
        const pos = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
        ).catch(() => null);
        if (pos) {
          location = { latitude_vao: pos.coords.latitude, longitude_vao: pos.coords.longitude };
        }
      }
      await API.post('/chamcong/checkin', { manv: user.manv, thietbi: 'Web Browser (Face)', ...location });
      showToast('✅ Check-in thành công!');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Lỗi check-in', 'error');
    } finally { setActionLoading(false); }
  };

  // Perform check-out
  const performCheckOut = async () => {
    if (!todayRecord) return;
    setActionLoading(true);
    try {
      let location = {};
      if (navigator.geolocation) {
        const pos = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
        ).catch(() => null);
        if (pos) {
          location = { latitude_ra: pos.coords.latitude, longitude_ra: pos.coords.longitude };
        }
      }
      await API.put(`/chamcong/checkout/${todayRecord.id}`, { ...location });
      showToast('✅ Check-out thành công!');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Lỗi check-out', 'error');
    } finally { setActionLoading(false); }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Stats
  const totalCong = records.filter(r => r.kyhieu === 'X').length;
  const totalPhep = records.filter(r => r.kyhieu === 'P').length;
  const totalVang = records.filter(r => r.kyhieu === 'V').length;
  const daysInMonth = new Date(year, month, 0).getDate();
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const record = records.find(r => { const d = new Date(r.ngay); return d.getDate() === day && d.getMonth() + 1 === month && d.getFullYear() === year; });
    const dayOfWeek = new Date(year, month - 1, day).getDay();
    return { day, record, isWeekend: dayOfWeek === 0 || dayOfWeek === 6 };
  });
  const kyhieuColors = {
    X: { bg: 'rgba(16,185,129,0.1)', color: '#10b981', label: 'Đủ công' },
    P: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b', label: 'Phép' },
    V: { bg: 'rgba(186,26,26,0.1)', color: '#ba1a1a', label: 'Vắng' }
  };

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* ===== CHECK-IN / CHECK-OUT BUTTONS ===== */}
      <div className="checkin-section">
        {canCheckIn && (
          <button
            className="checkin-btn checkin-btn-in"
            onClick={() => startFaceVerification('checkin')}
            disabled={actionLoading || cameraOpen}
            id="btn-checkin"
          >
            <div className="checkin-btn-icon">
              <span className="material-symbols-outlined">login</span>
            </div>
            <div className="checkin-btn-text">
              <span className="checkin-btn-label">CHECK-IN</span>
              <span className="checkin-btn-sub">Xác nhận khuôn mặt để vào ca</span>
            </div>
          </button>
        )}

        {canCheckOut && (
          <button
            className="checkin-btn checkin-btn-out"
            onClick={() => startFaceVerification('checkout')}
            disabled={actionLoading || cameraOpen}
            id="btn-checkout"
          >
            <div className="checkin-btn-icon">
              <span className="material-symbols-outlined">logout</span>
            </div>
            <div className="checkin-btn-text">
              <span className="checkin-btn-label">CHECK-OUT</span>
              <span className="checkin-btn-sub">Xác nhận khuôn mặt để kết thúc ca</span>
            </div>
          </button>
        )}
      </div>

      {/* ===== CAMERA VERIFICATION MODAL ===== */}
      {cameraOpen && (
        <div className="modal-overlay" onClick={closeCamera}>
          <div className="modal-content face-verify-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <span className="material-symbols-outlined" style={{ fontSize: '24px', verticalAlign: 'middle', marginRight: '8px', color: cameraAction === 'checkin' ? '#10b981' : 'var(--error)' }}>
                  {cameraAction === 'checkin' ? 'login' : 'logout'}
                </span>
                Xác minh khuôn mặt — {cameraAction === 'checkin' ? 'Check-in' : 'Check-out'}
              </h2>
              <button className="modal-close" onClick={closeCamera}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="modal-body" style={{ padding: 0 }}>
              <div className="camera-container">
                <div className="camera-viewport">
                  <video ref={videoRef} autoPlay playsInline muted className="camera-video" />
                  <canvas ref={overlayRef} className="camera-overlay" />

                  {/* Status overlay */}
                  {verifyStatus === 'success' && (
                    <div className="verify-overlay verify-success">
                      <span className="material-symbols-outlined" style={{ fontSize: '64px' }}>check_circle</span>
                      <p>Xác minh thành công!</p>
                    </div>
                  )}
                  {verifyStatus === 'fail' && (
                    <div className="verify-overlay verify-fail">
                      <span className="material-symbols-outlined" style={{ fontSize: '64px' }}>cancel</span>
                      <p>Khuôn mặt không khớp!</p>
                    </div>
                  )}

                  {/* Face indicator */}
                  <div className={`face-indicator ${faceDetected ? 'detected' : ''}`}>
                    <span className="material-symbols-outlined">{faceDetected ? 'check_circle' : 'face_retouching_natural'}</span>
                    <span>{faceDetected ? 'Khuôn mặt đã phát hiện' : 'Đang tìm khuôn mặt...'}</span>
                  </div>

                  {/* Model loading */}
                  {modelsLoading && (
                    <div className="model-loading-overlay">
                      <div className="loading-spinner"></div>
                      <p>Đang tải model nhận diện...</p>
                    </div>
                  )}
                </div>

                <div className="camera-controls">
                  <button
                    className={`btn-verify ${cameraAction === 'checkin' ? 'btn-verify-in' : 'btn-verify-out'}`}
                    onClick={verifyAndAction}
                    disabled={!faceDetected || verifying || verifyStatus === 'success'}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>
                      {verifying ? 'hourglass_empty' : verifyStatus === 'success' ? 'check' : 'fingerprint'}
                    </span>
                    <span>
                      {verifying ? 'Đang xác minh...' : verifyStatus === 'success' ? 'Đã xác minh!' : 'Xác minh & ' + (cameraAction === 'checkin' ? 'Check-in' : 'Check-out')}
                    </span>
                  </button>
                  <p className="camera-hint">
                    {faceDetected
                      ? '✅ Nhấn nút xác minh để so sánh khuôn mặt'
                      : '🔍 Hãy đưa khuôn mặt vào khung hình'}
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeCamera}>Hủy</button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' }}>
        <StatCard icon="how_to_reg" label="Ngày công" value={totalCong} color="var(--success)" bg="var(--success-container)" />
        <StatCard icon="beach_access" label="Ngày phép" value={totalPhep} color="var(--warning)" bg="var(--warning-container)" />
        <StatCard icon="person_off" label="Vắng mặt" value={totalVang} color="var(--error)" bg="var(--error-container)" />
        <StatCard icon="calendar_month" label="Ngày trong tháng" value={daysInMonth} color="var(--primary)" bg="var(--primary-fixed)" />
      </div>

      {/* Tabs */}
      <div className="page-actions" style={{ gap: '8px', justifyContent: 'flex-start' }}>
        <button className={`btn ${activeTab === 'calendar' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('calendar')}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>calendar_month</span> Lịch biểu công
        </button>
        <button className={`btn ${activeTab === 'log' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('log')}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>list_alt</span> Nhật ký chấm công
        </button>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <select className="btn btn-secondary" value={month} onChange={e => setMonth(parseInt(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>)}
          </select>
          <select className="btn btn-secondary" value={year} onChange={e => setYear(parseInt(e.target.value))}>
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Tab: Calendar */}
      {activeTab === 'calendar' && (
        <div style={{ background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--outline-variant)', padding: '24px' }}>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {Object.entries(kyhieuColors).map(([key, val]) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: val.bg, border: `1px solid ${val.color}` }}></div>
                <span style={{ color: 'var(--on-surface-variant)' }}>{val.label}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontWeight: 700, fontSize: '11px', color: 'var(--on-surface-variant)', padding: '6px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{d}</div>
            ))}
            {Array.from({ length: (new Date(year, month - 1, 1).getDay() + 6) % 7 }, (_, i) => <div key={`pad-${i}`}></div>)}
            {calendarDays.map(({ day, record, isWeekend }) => {
              const ky = record?.kyhieu;
              const style = ky && kyhieuColors[ky]
                ? { background: kyhieuColors[ky].bg, border: `1px solid ${kyhieuColors[ky].color}`, color: kyhieuColors[ky].color }
                : isWeekend ? { background: 'var(--surface-container)', border: '1px solid transparent', color: 'var(--outline)' }
                : { background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)', color: 'var(--on-surface-variant)' };
              return (
                <div key={day} style={{ ...style, borderRadius: 'var(--radius-md)', padding: '10px 4px', textAlign: 'center', minHeight: '50px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{day}</div>
                  {ky && <div style={{ fontSize: '11px', marginTop: '2px', fontWeight: 700 }}>{ky}</div>}
                  {record?.giovao && <div style={{ fontSize: '10px', marginTop: '2px', opacity: 0.7 }}>{record.giovao?.substring(0, 5)}</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Nhật ký chấm công */}
      {activeTab === 'log' && (
        <div className="data-table-wrapper">
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Ngày</th><th>Giờ đến</th><th>Giờ về</th><th>Ghi chú</th></tr></thead>
              <tbody>
                {attendanceLogs.length === 0 ? (
                  <tr><td colSpan="4"><div className="table-empty"><span className="material-symbols-outlined table-empty-icon">list_alt</span>Chưa có nhật ký</div></td></tr>
                ) : attendanceLogs.map(log => (
                  <tr key={log.id}>
                    <td>{log.ngay ? new Date(log.ngay).toLocaleDateString('vi-VN') : '—'}</td>
                    <td><span className="badge badge-success">{log.gio_den?.substring(0, 5) || '—'}</span></td>
                    <td><span className="badge badge-danger">{log.gio_ve?.substring(0, 5) || '—'}</span></td>
                    <td>{log.ghi_chu || '—'}</td>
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

const StatCard = ({ icon, label, value, color, bg }) => (
  <div style={{ background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--outline-variant)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>
      <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>{icon}</span>
    </div>
    <div>
      <div style={{ fontSize: '24px', fontWeight: 700, color, lineHeight: '32px' }}>{value}</div>
      <div style={{ fontSize: '12px', color: 'var(--on-surface-variant)', fontWeight: 400 }}>{label}</div>
    </div>
  </div>
);

export default ChamCongCuaToi;
