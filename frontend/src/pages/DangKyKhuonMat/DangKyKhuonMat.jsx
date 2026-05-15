import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as faceapi from 'face-api.js';
import API from '../../api/axiosConfig';
import '../shared.css';
import './DangKyKhuonMat.css';

const DangKyKhuonMat = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'ADMIN' || user.role === 'MANAGER';

  const [faces, setFaces] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Camera states
  const [cameraOpen, setCameraOpen] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [capturedDescriptor, setCapturedDescriptor] = useState(null);
  const [saving, setSaving] = useState(false);
  const [selectedManv, setSelectedManv] = useState('');

  // Camera refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch data
  const fetchData = useCallback(async () => {
    try {
      const [fRes, nvRes] = await Promise.all([
        API.get('/face').catch(() => ({ data: [] })),
        API.get('/nhanvien')
      ]);
      setFaces(fRes.data || []);
      setEmployees(nvRes.data);
    } catch { showToast('Lỗi tải dữ liệu', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Load face-api models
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

  // Open camera
  const openCamera = async () => {
    // Kiểm tra camera có khả dụng không (yêu cầu HTTPS hoặc localhost)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('⚠️ Camera không khả dụng. Trang web cần chạy trên HTTPS hoặc localhost để sử dụng camera.', 'error');
      return;
    }

    const loaded = await loadModels();
    if (!loaded) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setCapturedImage(null);
      setCapturedDescriptor(null);
      setFaceDetected(false);
      // Auto-set manv for non-admin users
      if (!isAdmin) {
        setSelectedManv(user.manv);
      }
    } catch (err) {
      console.error('Lỗi mở camera:', err);
      showToast('Không thể mở camera. Hãy kiểm tra quyền truy cập.', 'error');
    }
  };

  // Close camera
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
    setCapturedImage(null);
    setCapturedDescriptor(null);
    setFaceDetected(false);
    setSelectedManv('');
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
        // Draw custom face frame
        resized.forEach(det => {
          const { x, y, width, height } = det.detection.box;
          const padding = 10;

          // Green glow box
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 12;
          ctx.strokeRect(x - padding, y - padding, width + padding * 2, height + padding * 2);
          ctx.shadowBlur = 0;

          // Corner markers
          const cornerLen = 20;
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';

          // Top-left
          ctx.beginPath();
          ctx.moveTo(x - padding, y - padding + cornerLen);
          ctx.lineTo(x - padding, y - padding);
          ctx.lineTo(x - padding + cornerLen, y - padding);
          ctx.stroke();

          // Top-right
          ctx.beginPath();
          ctx.moveTo(x + width + padding - cornerLen, y - padding);
          ctx.lineTo(x + width + padding, y - padding);
          ctx.lineTo(x + width + padding, y - padding + cornerLen);
          ctx.stroke();

          // Bottom-left
          ctx.beginPath();
          ctx.moveTo(x - padding, y + height + padding - cornerLen);
          ctx.lineTo(x - padding, y + height + padding);
          ctx.lineTo(x - padding + cornerLen, y + height + padding);
          ctx.stroke();

          // Bottom-right
          ctx.beginPath();
          ctx.moveTo(x + width + padding - cornerLen, y + height + padding);
          ctx.lineTo(x + width + padding, y + height + padding);
          ctx.lineTo(x + width + padding, y + height + padding - cornerLen);
          ctx.stroke();

          // Label
          ctx.fillStyle = '#10b981';
          ctx.font = 'bold 14px Inter, sans-serif';
          ctx.fillText('Khuôn mặt phát hiện', x - padding, y - padding - 8);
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

  // Start detection when video is playing
  useEffect(() => {
    if (cameraOpen && modelsLoaded && videoRef.current) {
      const video = videoRef.current;
      const handlePlay = () => startDetection();
      video.addEventListener('playing', handlePlay);
      return () => video.removeEventListener('playing', handlePlay);
    }
  }, [cameraOpen, modelsLoaded, startDetection]);

  // Capture face
  const captureFrame = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Detect face with descriptor
    const detection = await faceapi
      .detectSingleFace(video, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      showToast('Không phát hiện khuôn mặt. Hãy thử lại.', 'error');
      return;
    }

    // Capture image from video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const imageData = canvas.toDataURL('image/jpeg', 0.8);

    setCapturedImage(imageData);
    setCapturedDescriptor(Array.from(detection.descriptor));

    // Stop detection loop but keep stream
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  };

  // Retake photo
  const retakePhoto = () => {
    setCapturedImage(null);
    setCapturedDescriptor(null);
    setFaceDetected(false);
    startDetection();
  };

  // Save face to backend
  const saveFace = async () => {
    const manv = isAdmin ? selectedManv : user.manv;
    if (!manv) {
      showToast('Vui lòng chọn nhân viên', 'error');
      return;
    }
    if (!capturedDescriptor || !capturedImage) {
      showToast('Chưa chụp ảnh khuôn mặt', 'error');
      return;
    }

    setSaving(true);
    try {
      await API.post('/face', {
        manv: manv,
        face_descriptor: JSON.stringify(capturedDescriptor),
        image_sample: capturedImage
      });
      showToast('Đăng ký khuôn mặt thành công! ✅');
      closeCamera();
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Lỗi lưu dữ liệu', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Delete face
  const handleDelete = async (manv, hoten) => {
    if (!window.confirm(`Xóa dữ liệu khuôn mặt của "${hoten}"?`)) return;
    try {
      await API.delete(`/face/${manv}`);
      showToast('Xóa thành công');
      fetchData();
    } catch { showToast('Lỗi xóa', 'error'); }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  if (loading) return <div className="dashboard-loading"><div className="loading-spinner"></div><p>Đang tải...</p></div>;

  return (
    <div className="page-container animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-actions">
        <div></div>
        <button className="btn btn-primary" onClick={openCamera} disabled={cameraOpen} id="btn-open-camera">
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>photo_camera</span>
          Đăng ký khuôn mặt
        </button>
      </div>

      {/* ===== CAMERA MODAL ===== */}
      {cameraOpen && (
        <div className="modal-overlay" onClick={closeCamera}>
          <div className="modal-content face-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <span className="material-symbols-outlined" style={{ fontSize: '24px', verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }}>face</span>
                Đăng ký khuôn mặt
              </h2>
              <button className="modal-close" onClick={closeCamera}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="modal-body face-modal-body">
              {/* Admin: Chọn nhân viên */}
              {isAdmin && !capturedImage && (
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label>Chọn nhân viên để đăng ký *</label>
                  <select value={selectedManv} onChange={e => setSelectedManv(e.target.value)}>
                    <option value="">-- Chọn nhân viên --</option>
                    {employees.map(nv => (
                      <option key={nv.manv} value={nv.manv}>{nv.hoten} (NV{String(nv.manv).padStart(4, '0')})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Camera View */}
              {!capturedImage ? (
                <div className="camera-container">
                  <div className="camera-viewport">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="camera-video"
                    />
                    <canvas ref={overlayRef} className="camera-overlay" />

                    {/* Face detection indicator */}
                    <div className={`face-indicator ${faceDetected ? 'detected' : ''}`}>
                      <span className="material-symbols-outlined">{faceDetected ? 'check_circle' : 'face_retouching_natural'}</span>
                      <span>{faceDetected ? 'Khuôn mặt đã phát hiện' : 'Đang tìm khuôn mặt...'}</span>
                    </div>

                    {/* Model loading indicator */}
                    {modelsLoading && (
                      <div className="model-loading-overlay">
                        <div className="loading-spinner"></div>
                        <p>Đang tải model nhận diện...</p>
                      </div>
                    )}
                  </div>

                  <div className="camera-controls">
                    <button
                      className="btn-capture"
                      onClick={captureFrame}
                      disabled={!faceDetected}
                      title={faceDetected ? 'Chụp ảnh' : 'Chờ phát hiện khuôn mặt'}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>photo_camera</span>
                    </button>
                    <p className="camera-hint">
                      {faceDetected
                        ? '✅ Nhấn nút chụp để lưu khuôn mặt'
                        : '🔍 Hãy đưa khuôn mặt vào khung hình'
                      }
                    </p>
                  </div>
                </div>
              ) : (
                /* Captured Image Preview */
                <div className="captured-preview">
                  <div className="preview-image-wrapper">
                    <img src={capturedImage} alt="Ảnh chụp" className="preview-image" />
                    <div className="preview-badge">
                      <span className="material-symbols-outlined">verified</span>
                      Khuôn mặt đã xác nhận
                    </div>
                  </div>

                  <div className="preview-info">
                    <div className="preview-info-item">
                      <span className="material-symbols-outlined">person</span>
                      <div>
                        <strong>Nhân viên:</strong>
                        <span>
                          {(() => {
                            const manv = isAdmin ? selectedManv : user.manv;
                            const emp = employees.find(e => String(e.manv) === String(manv));
                            return emp ? `${emp.hoten} (NV${String(emp.manv).padStart(4, '0')})` : user.hoten || 'Đang đăng nhập';
                          })()}
                        </span>
                      </div>
                    </div>
                    <div className="preview-info-item">
                      <span className="material-symbols-outlined">fingerprint</span>
                      <div>
                        <strong>Face Descriptor:</strong>
                        <span>128 điểm đặc trưng đã trích xuất</span>
                      </div>
                    </div>
                    <div className="preview-info-item">
                      <span className="material-symbols-outlined">schedule</span>
                      <div>
                        <strong>Thời gian:</strong>
                        <span>{new Date().toLocaleString('vi-VN')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              {capturedImage ? (
                <>
                  <button className="btn btn-secondary" onClick={retakePhoto}>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>replay</span>
                    Chụp lại
                  </button>
                  <button className="btn btn-primary" onClick={saveFace} disabled={saving}>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>save</span>
                    {saving ? 'Đang lưu...' : 'Xác nhận & Lưu'}
                  </button>
                </>
              ) : (
                <button className="btn btn-secondary" onClick={closeCamera}>Hủy</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* ===== FACE DATA TABLE ===== */}
      <div className="data-table-wrapper">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã NV</th>
                <th>Họ tên</th>
                <th>Ảnh mẫu</th>
                <th>Cập nhật lúc</th>
                <th>Trạng thái</th>
                {isAdmin && <th>Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {faces.length === 0 ? (
                <tr><td colSpan={isAdmin ? 6 : 5}>
                  <div className="table-empty">
                    <span className="material-symbols-outlined table-empty-icon">face</span>
                    Chưa có dữ liệu khuôn mặt
                  </div>
                </td></tr>
              ) : faces.map(f => (
                <tr key={f.manv}>
                  <td><span className="badge badge-info">NV{String(f.manv).padStart(4, '0')}</span></td>
                  <td><strong>{f.hoten}</strong></td>
                  <td>
                    {f.image_sample ? (
                      <div className="face-thumbnail-wrapper">
                        <img
                          src={f.image_sample}
                          alt={f.hoten}
                          className="face-thumbnail"
                        />
                      </div>
                    ) : (
                      <span className="badge badge-neutral">Chưa có</span>
                    )}
                  </td>
                  <td>{f.updated_at ? new Date(f.updated_at).toLocaleString('vi-VN') : '—'}</td>
                  <td>
                    {f.face_descriptor
                      ? <span className="badge badge-success">Đã đăng ký</span>
                      : <span className="badge badge-danger">Chưa có</span>
                    }
                  </td>
                  {isAdmin && (
                    <td>
                      <div className="table-actions">
                        <button className="btn-icon" onClick={() => handleDelete(f.manv, f.hoten)} title="Xóa" style={{ color: 'var(--error)' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>delete</span>
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DangKyKhuonMat;
