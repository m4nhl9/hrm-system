-- ==========================================================
-- HỆ THỐNG PHÂN QUYỀN ĐỘNG (Dynamic Permission System)
-- ==========================================================

-- Danh sách tất cả các quyền hạn trong hệ thống
-- Admin có thể gán bất kỳ quyền nào cho bất kỳ user nào
CREATE TABLE IF NOT EXISTS tb_PERMISSION (
    IDPERM SERIAL PRIMARY KEY,
    CODEPERM VARCHAR(50) UNIQUE NOT NULL,   -- Mã quyền duy nhất (VD: 'MANAGE_EMPLOYEE')
    TENPERM VARCHAR(100) NOT NULL,           -- Tên hiển thị (VD: 'Quản lý nhân viên')
    NHOMPERM VARCHAR(50) NOT NULL,           -- Nhóm chức năng (VD: 'NHANSU', 'LUONG', 'CHAMCONG')
    MOTA TEXT                                -- Mô tả chi tiết
);

-- Bảng trung gian: Gán quyền cho từng User
CREATE TABLE IF NOT EXISTS tb_USER_PERMISSION (
    ID SERIAL PRIMARY KEY,
    IDUSER INT REFERENCES tb_USER(IDUSER) ON DELETE CASCADE,
    IDPERM INT REFERENCES tb_PERMISSION(IDPERM) ON DELETE CASCADE,
    GRANTED_BY INT REFERENCES tb_USER(IDUSER), -- Ai cấp quyền này
    GRANTED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(IDUSER, IDPERM)                     -- Mỗi user chỉ có 1 bản ghi cho mỗi quyền
);

-- ==========================================================
-- DỮ LIỆU MẪU: Danh sách quyền hạn trong hệ thống
-- ==========================================================
INSERT INTO tb_PERMISSION (CODEPERM, TENPERM, NHOMPERM, MOTA) VALUES
  -- Nhóm: Nhân sự
  ('VIEW_EMPLOYEE',     'Xem danh sách nhân viên',     'NHANSU',   'Quyền xem thông tin nhân viên'),
  ('MANAGE_EMPLOYEE',   'Thêm/Sửa/Xóa nhân viên',     'NHANSU',   'Quyền thêm, sửa, xóa hồ sơ nhân viên'),
  ('VIEW_DEPARTMENT',   'Xem phòng ban',               'NHANSU',   'Quyền xem danh sách phòng ban'),
  ('MANAGE_DEPARTMENT', 'Quản lý phòng ban',           'NHANSU',   'Quyền thêm, sửa, xóa phòng ban'),
  ('VIEW_POSITION',     'Xem chức vụ',                 'NHANSU',   'Quyền xem danh sách chức vụ'),
  ('MANAGE_POSITION',   'Quản lý chức vụ',             'NHANSU',   'Quyền thêm, sửa, xóa chức vụ'),

  -- Nhóm: Chấm công
  ('VIEW_ATTENDANCE',   'Xem bảng chấm công',         'CHAMCONG', 'Quyền xem bảng công tổng hợp'),
  ('MANAGE_ATTENDANCE', 'Quản lý chấm công',          'CHAMCONG', 'Quyền chỉnh sửa, điều chỉnh dữ liệu chấm công'),
  ('CHECKIN',           'Chấm công cá nhân',           'CHAMCONG', 'Quyền thực hiện check-in/check-out'),

  -- Nhóm: Hợp đồng
  ('VIEW_CONTRACT',     'Xem hợp đồng',               'HOPDONG',  'Quyền xem danh sách hợp đồng LĐ'),
  ('MANAGE_CONTRACT',   'Quản lý hợp đồng',           'HOPDONG',  'Quyền thêm, sửa, xóa hợp đồng LĐ'),

  -- Nhóm: Lương
  ('VIEW_SALARY',       'Xem bảng lương',             'LUONG',    'Quyền xem bảng lương tổng hợp'),
  ('MANAGE_SALARY',     'Tính lương & chốt kỳ',       'LUONG',    'Quyền tính lương, tạo kỳ công, chốt bảng lương'),
  ('VIEW_MY_SALARY',    'Xem lương cá nhân',          'LUONG',    'Quyền xem phiếu lương của chính mình'),

  -- Nhóm: Dashboard & Báo cáo
  ('VIEW_DASHBOARD',    'Xem tổng quan',              'BAOCAO',   'Quyền xem trang Tổng quan/Dashboard'),
  ('VIEW_REPORT',       'Xem báo cáo',                'BAOCAO',   'Quyền xem các loại báo cáo tổng hợp'),

  -- Nhóm: Biến động nhân sự
  ('VIEW_TRANSFER',     'Xem điều chuyển',             'NHANSU',   'Quyền xem lịch sử điều chuyển nhân sự'),
  ('MANAGE_TRANSFER',   'Quản lý điều chuyển',         'NHANSU',   'Quyền tạo/xóa quyết định điều chuyển'),
  ('VIEW_INSURANCE',    'Xem bảo hiểm',               'NHANSU',   'Quyền xem thông tin bảo hiểm nhân viên'),
  ('MANAGE_INSURANCE',  'Quản lý bảo hiểm',           'NHANSU',   'Quyền thêm/sửa/xóa thông tin bảo hiểm'),
  ('VIEW_REWARD',       'Xem khen thưởng/kỷ luật',    'NHANSU',   'Quyền xem danh sách khen thưởng, kỷ luật'),
  ('MANAGE_REWARD',     'Quản lý khen thưởng/kỷ luật','NHANSU',   'Quyền thêm/sửa/xóa khen thưởng, kỷ luật'),
  ('VIEW_RESIGNATION',  'Xem thôi việc',              'NHANSU',   'Quyền xem danh sách quyết định thôi việc'),
  ('MANAGE_RESIGNATION','Quản lý thôi việc',          'NHANSU',   'Quyền tạo/xóa quyết định thôi việc'),
  ('VIEW_SALARY_CHANGE','Xem nâng lương',             'LUONG',    'Quyền xem lịch sử nâng lương'),
  ('MANAGE_SALARY_CHANGE','Quản lý nâng lương',       'LUONG',    'Quyền tạo/xóa quyết định nâng lương'),

  -- Nhóm: Cấu hình & Hệ thống
  ('VIEW_CONFIG',       'Xem cấu hình hệ thống',      'HETHONG',  'Quyền xem tham số cấu hình, công ty, ngày lễ'),
  ('MANAGE_CONFIG',     'Quản lý cấu hình',           'HETHONG',  'Quyền thêm/sửa/xóa cấu hình, công ty, ngày lễ'),
  ('MANAGE_USERS',      'Quản lý tài khoản',          'HETHONG',  'Quyền tạo/khóa/reset mật khẩu tài khoản'),
  ('MANAGE_PERMISSION', 'Phân quyền hệ thống',        'HETHONG',  'Quyền gán/gỡ bỏ quyền cho người khác'),
  ('VIEW_AUDIT_LOG',    'Xem nhật ký hệ thống',       'HETHONG',  'Quyền xem Audit Log'),
  ('MANAGE_FACE',       'Quản lý nhận diện khuôn mặt','HETHONG',  'Quyền đăng ký/xóa dữ liệu khuôn mặt nhân viên')
ON CONFLICT (CODEPERM) DO NOTHING;

-- ==========================================================
-- GÁN QUYỀN MẶC ĐỊNH CHO ADMIN (User đầu tiên - IDUSER = 1)
-- Admin luôn có tất cả quyền
-- ==========================================================
INSERT INTO tb_USER_PERMISSION (IDUSER, IDPERM, GRANTED_BY)
SELECT 1, IDPERM, 1 FROM tb_PERMISSION
ON CONFLICT (IDUSER, IDPERM) DO NOTHING;
