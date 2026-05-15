import * as FaceModel from '../models/faceModel.js';

export const getAll = async (req, res) => {
  try {
    const data = await FaceModel.getAllFaces();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const getByNhanVien = async (req, res) => {
  try {
    const data = await FaceModel.getFaceByNhanVien(req.params.manv);
    res.json(data || {});
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const upsert = async (req, res) => {
  try {
    const { manv, face_descriptor, image_sample } = req.body;
    if (!manv || !face_descriptor) {
      return res.status(400).json({ message: 'Mã NV và dữ liệu khuôn mặt không được để trống' });
    }
    const data = await FaceModel.upsertFace(manv, face_descriptor, image_sample);
    res.json({ message: 'Lưu dữ liệu khuôn mặt thành công', data });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};

export const remove = async (req, res) => {
  try {
    const data = await FaceModel.deleteFace(req.params.manv);
    if (!data) return res.status(404).json({ message: 'Không tìm thấy dữ liệu khuôn mặt' });
    res.json({ message: 'Xóa dữ liệu khuôn mặt thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống' });
  }
};
