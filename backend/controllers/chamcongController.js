import * as ChamCongModel from '../models/chamcongModel.js';
import * as AttendanceLog from '../models/attendanceLogModel.js';
import { createLog } from '../models/syslogModel.js';
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';

export const getByMonth = asyncHandler(async (req, res) => {
  const { thang, nam } = req.query;
  const t = thang || new Date().getMonth() + 1;
  const n = nam || new Date().getFullYear();
  const data = await ChamCongModel.getChamCongByMonth(t, n);
  res.json(data);
});

export const getByNhanVien = asyncHandler(async (req, res) => {
  const { thang, nam } = req.query;
  const data = await ChamCongModel.getChamCongByNhanVien(
    req.params.manv,
    thang || new Date().getMonth() + 1,
    nam || new Date().getFullYear()
  );
  res.json(data);
});

export const checkIn = asyncHandler(async (req, res) => {
  const manv = req.body.manv || req.user.manv;
  if (!manv) throw new AppError('Không xác định được nhân viên', 400);

  // Chỉ chặn nếu đang có phiên chưa checkout (tránh checkin trùng)
  const existing = await ChamCongModel.getTodayRecord(manv);
  if (existing && !existing.giora) {
    throw new AppError('Bạn đã check-in rồi, vui lòng check-out trước', 400);
  }

  const now = new Date();
  const data = await ChamCongModel.checkIn({
    ...req.body,
    manv,
    ngay: now.toISOString().split('T')[0],
    giovao: now.toTimeString().split(' ')[0],
  });

  // Ghi nhật ký chấm công
  await AttendanceLog.logCheckIn(manv);

  // Ghi system log
  await createLog({
    iduser: req.user.id,
    hanh_dong: 'Check-in',
    bang_tac_dong: 'tb_BANGCONG_NV_CT',
    dulieu_cu: null,
    dulieu_moi: JSON.stringify({ manv, giovao: data.giovao, ngay: data.ngay })
  });

  res.status(201).json({ message: 'Check-in thành công', data });
});

export const checkOut = asyncHandler(async (req, res) => {
  const now = new Date();
  const data = await ChamCongModel.checkOut(req.params.id, {
    ...req.body,
    giora: now.toTimeString().split(' ')[0],
  });
  if (!data) throw new AppError('Không tìm thấy bản ghi chấm công', 404);

  // Ghi nhật ký chấm công
  await AttendanceLog.logCheckOut(data.manv);

  // Ghi system log
  await createLog({
    iduser: req.user.id,
    hanh_dong: 'Check-out',
    bang_tac_dong: 'tb_BANGCONG_NV_CT',
    dulieu_cu: null,
    dulieu_moi: JSON.stringify({ manv: data.manv, giora: data.giora, ngay: data.ngay })
  });

  res.json({ message: 'Check-out thành công', data });
});

export const getTongHop = asyncHandler(async (req, res) => {
  const { thang, nam } = req.query;
  const data = await ChamCongModel.tongHopCong(
    thang || new Date().getMonth() + 1,
    nam || new Date().getFullYear()
  );
  res.json(data);
});

export const getTodayRecord = asyncHandler(async (req, res) => {
  const data = await ChamCongModel.getTodayRecord(req.params.manv);
  res.json(data || null);
});

// === Nhật ký chấm công ===
export const getAttendanceLog = asyncHandler(async (req, res) => {
  const { thang, nam } = req.query;
  const t = thang || new Date().getMonth() + 1;
  const n = nam || new Date().getFullYear();
  const data = await AttendanceLog.getAll(t, n);
  res.json(data);
});

export const getMyAttendanceLog = asyncHandler(async (req, res) => {
  const { thang, nam } = req.query;
  const data = await AttendanceLog.getByNhanVien(
    req.user.manv,
    thang || new Date().getMonth() + 1,
    nam || new Date().getFullYear()
  );
  res.json(data);
});

export const getTodayAttendanceLog = asyncHandler(async (req, res) => {
  const data = await AttendanceLog.getTodayLog(req.user.manv);
  res.json(data || null);
});
