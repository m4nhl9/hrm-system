import React, { useRef, useEffect, useState } from 'react';
import './SignaturePad.css';

/**
 * SignaturePad — Component vẽ chữ ký tay
 * Props:
 *   onSave(base64)  — callback khi ký xong
 *   value           — base64 string hiện có (xem lại)
 *   readOnly        — chỉ xem, không ký
 *   label           — tiêu đề (VD: "Người lập phiếu")
 *   subLabel        — mô tả phụ (VD: "Ký và ghi rõ họ tên")
 *   width/height    — kích thước canvas
 */
const SignaturePad = ({ onSave, value, readOnly = false, label = 'Chữ ký', subLabel = 'Ký và ghi rõ họ tên', width = 320, height = 160 }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Set canvas resolution for retina
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);

    // Nếu có value (xem lại chữ ký đã lưu)
    if (value) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, width, height);
      };
      img.src = value;
      setHasSignature(true);
      setSaved(true);
    }

    // Pen style
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [value, width, height]);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDraw = (e) => {
    if (readOnly || saved) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing || readOnly || saved) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    setHasSignature(true);
  };

  const endDraw = (e) => {
    if (!isDrawing) return;
    e?.preventDefault();
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setHasSignature(false);
    setSaved(false);
  };

  const handleSave = () => {
    if (!hasSignature) return;
    const canvas = canvasRef.current;
    const base64 = canvas.toDataURL('image/png');
    setSaved(true);
    if (onSave) onSave(base64);
  };

  return (
    <div className="signature-pad-container">
      <div className="signature-pad-label">{label}</div>
      <div className={`signature-pad-canvas-wrapper ${readOnly ? 'readonly' : ''} ${saved ? 'saved' : ''}`}>
        <canvas
          ref={canvasRef}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
        {!hasSignature && !readOnly && !saved && (
          <div className="signature-pad-placeholder">
            <span className="material-symbols-outlined">draw</span>
            <span>Ký tại đây</span>
          </div>
        )}
        {saved && (
          <div className="signature-pad-saved-badge">
            <span className="material-symbols-outlined">check_circle</span>
          </div>
        )}
      </div>
      <div className="signature-pad-sub-label">{subLabel}</div>
      {!readOnly && (
        <div className="signature-pad-actions">
          <button type="button" className="sig-btn sig-btn-clear" onClick={handleClear} disabled={!hasSignature && !saved}>
            <span className="material-symbols-outlined">refresh</span> Xóa
          </button>
          {!saved && (
            <button type="button" className="sig-btn sig-btn-save" onClick={handleSave} disabled={!hasSignature}>
              <span className="material-symbols-outlined">check</span> Xác nhận
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SignaturePad;
