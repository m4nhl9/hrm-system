import * as MailboxModel from '../models/mailboxModel.js';
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';

export const getInbox = asyncHandler(async (req, res) => {
  const data = await MailboxModel.getInbox(req.user.id);
  res.json(data);
});

export const getSent = asyncHandler(async (req, res) => {
  const data = await MailboxModel.getSent(req.user.id);
  res.json(data);
});

export const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await MailboxModel.getUnreadCount(req.user.id);
  res.json({ count });
});

export const send = asyncHandler(async (req, res) => {
  const { receiver_id, subject, content } = req.body;
  if (!receiver_id || !subject) {
    throw new AppError('Vui lòng nhập người nhận và tiêu đề', 400);
  }
  const data = await MailboxModel.sendMail({
    sender_id: req.user.id,
    receiver_id,
    subject,
    content: content || '',
    related_type: 'GENERAL',
    related_id: null
  });
  res.status(201).json({ message: 'Gửi thư thành công', data });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const data = await MailboxModel.markAsRead(req.params.id, req.user.id);
  if (!data) throw new AppError('Không tìm thấy thư', 404);
  res.json({ message: 'Đã đánh dấu đã đọc', data });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await MailboxModel.markAllAsRead(req.user.id);
  res.json({ message: 'Đã đánh dấu tất cả đã đọc' });
});

export const getReceivers = asyncHandler(async (req, res) => {
  const data = await MailboxModel.getReceiverList();
  res.json(data);
});
