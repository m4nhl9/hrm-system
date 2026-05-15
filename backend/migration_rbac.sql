-- ============================================================
-- RBAC MIGRATION SCRIPT v2
-- Chuyển đổi permission cũ → MODULE_ACTION + bỏ macty
-- ============================================================

BEGIN;

-- ============================================================
-- PHASE 0: Bỏ cột macty (hệ thống đơn công ty)
-- ============================================================
ALTER TABLE tb_USER DROP COLUMN IF EXISTS macty;
ALTER TABLE tb_PHONGBAN DROP COLUMN IF EXISTS macty;

-- ============================================================
-- PHASE 1: Chuẩn hóa ROLE
-- ============================================================
UPDATE tb_USER SET ROLE = 'MANAGER' WHERE ROLE = 'HR';
UPDATE tb_USER SET ROLE = 'EMPLOYEE' WHERE ROLE = 'USER';

-- ============================================================
-- PHASE 2: Reset permissions → chuẩn MODULE_ACTION
-- ============================================================
DELETE FROM tb_USER_PERMISSION;
DELETE FROM tb_PERMISSION;
ALTER SEQUENCE tb_permission_idperm_seq RESTART WITH 1;

INSERT INTO tb_PERMISSION (CODEPERM, TENPERM, NHOMPERM, MOTA) VALUES
-- NHÂN SỰ
('NHANVIEN_VIEW','Xem nhân viên','NHANSU','Xem danh sách nhân viên'),
('NHANVIEN_CREATE','Thêm nhân viên','NHANSU','Thêm nhân viên mới'),
('NHANVIEN_UPDATE','Sửa nhân viên','NHANSU','Cập nhật thông tin nhân viên'),
('NHANVIEN_DELETE','Xóa nhân viên','NHANSU','Xóa hoặc nghỉ việc'),
('PHONGBAN_VIEW','Xem phòng ban','NHANSU','Xem danh sách phòng ban'),
('PHONGBAN_CREATE','Thêm phòng ban','NHANSU','Tạo phòng ban mới'),
('PHONGBAN_UPDATE','Sửa phòng ban','NHANSU','Cập nhật phòng ban'),
('PHONGBAN_DELETE','Xóa phòng ban','NHANSU','Xóa phòng ban'),
('CHUCVU_VIEW','Xem chức vụ','NHANSU','Xem danh sách chức vụ'),
('CHUCVU_CREATE','Thêm chức vụ','NHANSU','Tạo chức vụ mới'),
('CHUCVU_UPDATE','Sửa chức vụ','NHANSU','Cập nhật chức vụ'),
('CHUCVU_DELETE','Xóa chức vụ','NHANSU','Xóa chức vụ'),
('HOPDONG_VIEW','Xem hợp đồng','NHANSU','Xem danh sách hợp đồng'),
('HOPDONG_CREATE','Tạo hợp đồng','NHANSU','Tạo hợp đồng mới'),
('HOPDONG_UPDATE','Sửa hợp đồng','NHANSU','Cập nhật hợp đồng'),
('HOPDONG_DELETE','Xóa hợp đồng','NHANSU','Xóa hợp đồng'),
-- CHẤM CÔNG
('CHAMCONG_VIEW','Xem chấm công','CHAMCONG','Xem bảng chấm công'),
('CHAMCONG_CREATE','Check-in/out','CHAMCONG','Chấm công vào/ra'),
('CHAMCONG_UPDATE','Sửa chấm công','CHAMCONG','Sửa dữ liệu chấm công'),
('CHAMCONG_DELETE','Xóa chấm công','CHAMCONG','Xóa dữ liệu chấm công'),
-- LƯƠNG
('LUONG_VIEW','Xem bảng lương','LUONG','Xem bảng lương'),
('LUONG_CREATE','Tạo kỳ/tính lương','LUONG','Tạo kỳ công và tính lương'),
('LUONG_UPDATE','Sửa lương','LUONG','Cập nhật bảng lương'),
('LUONG_DELETE','Xóa lương','LUONG','Xóa dữ liệu lương'),
-- BIẾN ĐỘNG
('KHENTHUONG_VIEW','Xem khen thưởng/kỷ luật','BIENDONG','Xem khen thưởng kỷ luật'),
('KHENTHUONG_CREATE','Thêm khen thưởng','BIENDONG','Thêm khen thưởng kỷ luật'),
('KHENTHUONG_UPDATE','Sửa khen thưởng','BIENDONG','Cập nhật khen thưởng'),
('KHENTHUONG_DELETE','Xóa khen thưởng','BIENDONG','Xóa khen thưởng'),
('DIEUCHUYEN_VIEW','Xem điều chuyển','BIENDONG','Xem quyết định điều chuyển'),
('DIEUCHUYEN_CREATE','Tạo điều chuyển','BIENDONG','Tạo quyết định điều chuyển'),
('DIEUCHUYEN_UPDATE','Sửa điều chuyển','BIENDONG','Cập nhật điều chuyển'),
('DIEUCHUYEN_DELETE','Xóa điều chuyển','BIENDONG','Xóa điều chuyển'),
('NANGLUONG_VIEW','Xem nâng lương','BIENDONG','Xem quyết định nâng lương'),
('NANGLUONG_CREATE','Tạo nâng lương','BIENDONG','Tạo quyết định nâng lương'),
('NANGLUONG_UPDATE','Sửa nâng lương','BIENDONG','Cập nhật nâng lương'),
('NANGLUONG_DELETE','Xóa nâng lương','BIENDONG','Xóa nâng lương'),
('THOIVIEC_VIEW','Xem thôi việc','BIENDONG','Xem quyết định thôi việc'),
('THOIVIEC_CREATE','Tạo thôi việc','BIENDONG','Tạo quyết định thôi việc'),
('THOIVIEC_UPDATE','Sửa thôi việc','BIENDONG','Cập nhật thôi việc'),
('THOIVIEC_DELETE','Xóa thôi việc','BIENDONG','Xóa thôi việc'),
('BAOHIEM_VIEW','Xem bảo hiểm','BIENDONG','Xem danh sách bảo hiểm'),
('BAOHIEM_CREATE','Thêm bảo hiểm','BIENDONG','Thêm bảo hiểm'),
('BAOHIEM_UPDATE','Sửa bảo hiểm','BIENDONG','Cập nhật bảo hiểm'),
('BAOHIEM_DELETE','Xóa bảo hiểm','BIENDONG','Xóa bảo hiểm'),
-- HỆ THỐNG
('NHATKY_VIEW','Xem nhật ký','HETHONG','Xem nhật ký hệ thống'),
('CAIDAT_VIEW','Xem cài đặt','HETHONG','Xem cấu hình hệ thống'),
('CAIDAT_UPDATE','Sửa cài đặt','HETHONG','Cập nhật cấu hình'),
('PHANQUYEN_VIEW','Xem phân quyền','HETHONG','Xem danh sách phân quyền'),
('PHANQUYEN_UPDATE','Sửa phân quyền','HETHONG','Cập nhật phân quyền'),
('FACE_VIEW','Xem khuôn mặt','HETHONG','Xem khuôn mặt đã đăng ký'),
('FACE_CREATE','Đăng ký khuôn mặt','HETHONG','Đăng ký khuôn mặt'),
('FACE_DELETE','Xóa khuôn mặt','HETHONG','Xóa dữ liệu khuôn mặt'),
('MAILBOX_VIEW','Xem hòm thư','HETHONG','Xem hòm thư nội bộ'),
('MAILBOX_CREATE','Gửi thư','HETHONG','Gửi thư nội bộ')
;

-- ============================================================
-- PHASE 3: Gán quyền mặc định
-- ============================================================

-- MANAGER: quyền quản lý phạm vi phòng ban
DO $$
DECLARE
  mgr RECORD;
  mgr_perms TEXT[] := ARRAY[
    'NHANVIEN_VIEW','NHANVIEN_CREATE','NHANVIEN_UPDATE',
    'PHONGBAN_VIEW','CHUCVU_VIEW',
    'HOPDONG_VIEW','HOPDONG_CREATE','HOPDONG_UPDATE',
    'CHAMCONG_VIEW','CHAMCONG_CREATE',
    'LUONG_VIEW',
    'KHENTHUONG_VIEW','KHENTHUONG_CREATE','KHENTHUONG_UPDATE',
    'DIEUCHUYEN_VIEW','NANGLUONG_VIEW','THOIVIEC_VIEW','BAOHIEM_VIEW',
    'NHATKY_VIEW',
    'FACE_VIEW','FACE_CREATE',
    'MAILBOX_VIEW','MAILBOX_CREATE'
  ];
BEGIN
  FOR mgr IN SELECT IDUSER FROM tb_USER WHERE ROLE = 'MANAGER' LOOP
    INSERT INTO tb_USER_PERMISSION (IDUSER, IDPERM, GRANTED_BY)
    SELECT mgr.IDUSER, p.IDPERM, 1
    FROM tb_PERMISSION p WHERE p.CODEPERM = ANY(mgr_perms)
    ON CONFLICT (IDUSER, IDPERM) DO NOTHING;
  END LOOP;
END; $$;

-- EMPLOYEE: quyền cá nhân cơ bản
DO $$
DECLARE
  emp RECORD;
  emp_perms TEXT[] := ARRAY[
    'CHAMCONG_CREATE',
    'FACE_CREATE',
    'MAILBOX_VIEW','MAILBOX_CREATE'
  ];
BEGIN
  FOR emp IN SELECT IDUSER FROM tb_USER WHERE ROLE = 'EMPLOYEE' LOOP
    INSERT INTO tb_USER_PERMISSION (IDUSER, IDPERM, GRANTED_BY)
    SELECT emp.IDUSER, p.IDPERM, 1
    FROM tb_PERMISSION p WHERE p.CODEPERM = ANY(emp_perms)
    ON CONFLICT (IDUSER, IDPERM) DO NOTHING;
  END LOOP;
END; $$;

COMMIT;
