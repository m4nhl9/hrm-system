-- ==========================================================
-- MIGRATION V2: Nâng cấp hệ thống Multi-Company + Hòm thư + Nhật ký chấm công
-- Chạy file này SAU khi đã có database_setup.sql và permission_setup.sql
-- ==========================================================

-- 1. Bổ sung cột cho tb_USER
ALTER TABLE tb_USER ADD COLUMN IF NOT EXISTS IS_FIRST_LOGIN BOOLEAN DEFAULT TRUE;
ALTER TABLE tb_USER ADD COLUMN IF NOT EXISTS MACTY INT REFERENCES tb_CONGTY(MACTY);

-- 2. Bổ sung cột cho tb_NHANVIEN
ALTER TABLE tb_NHANVIEN ADD COLUMN IF NOT EXISTS IS_PROFILE_UPDATED BOOLEAN DEFAULT FALSE;

-- 3. Bổ sung cột cho tb_PHONGBAN (liên kết Công ty + Trưởng/Phó phòng)
ALTER TABLE tb_PHONGBAN ADD COLUMN IF NOT EXISTS MACTY INT REFERENCES tb_CONGTY(MACTY);
ALTER TABLE tb_PHONGBAN ADD COLUMN IF NOT EXISTS ID_TRUONGPHONG INT REFERENCES tb_NHANVIEN(MANV);
ALTER TABLE tb_PHONGBAN ADD COLUMN IF NOT EXISTS ID_PHOPHONG INT REFERENCES tb_NHANVIEN(MANV);

-- 4. Bổ sung cột cho tb_BOPHAN (liên kết Công ty)
ALTER TABLE tb_BOPHAN ADD COLUMN IF NOT EXISTS MACTY INT REFERENCES tb_CONGTY(MACTY);

-- 5. Bổ sung cột cho tb_NHANVIEN_DIEUCHUYEN (điều chuyển liên công ty)
ALTER TABLE tb_NHANVIEN_DIEUCHUYEN ADD COLUMN IF NOT EXISTS MACTY_CU INT REFERENCES tb_CONGTY(MACTY);
ALTER TABLE tb_NHANVIEN_DIEUCHUYEN ADD COLUMN IF NOT EXISTS MACTY_MOI INT REFERENCES tb_CONGTY(MACTY);

-- 6. Tạo bảng HÒM THƯ
CREATE TABLE IF NOT EXISTS tb_MAILBOX (
    ID SERIAL PRIMARY KEY,
    SENDER_ID INT REFERENCES tb_USER(IDUSER),
    RECEIVER_ID INT REFERENCES tb_USER(IDUSER),
    SUBJECT VARCHAR(255) NOT NULL,
    CONTENT TEXT,
    SENT_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    IS_READ BOOLEAN DEFAULT FALSE,
    RELATED_TYPE VARCHAR(50),  -- 'THOI_VIEC', 'KHEN_THUONG', 'KY_LUAT', 'DIEU_CHUYEN', 'GENERAL'
    RELATED_ID VARCHAR(50)     -- Số QĐ liên quan (nếu có)
);

-- 7. Tạo bảng NHẬT KÝ CHẤM CÔNG (Attendance Log riêng)
CREATE TABLE IF NOT EXISTS tb_ATTENDANCE_LOG (
    ID SERIAL PRIMARY KEY,
    MANV INT REFERENCES tb_NHANVIEN(MANV),
    NGAY DATE DEFAULT CURRENT_DATE,
    GIO_DEN TIME,
    GIO_VE TIME,
    GHI_CHU TEXT,
    CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Bổ sung quyền mới cho Hòm thư
INSERT INTO tb_PERMISSION (CODEPERM, TENPERM, NHOMPERM, MOTA) VALUES
  ('VIEW_MAILBOX',    'Xem hòm thư',         'HETHONG',  'Quyền xem tin nhắn cá nhân'),
  ('SEND_MAIL',       'Gửi thư',             'HETHONG',  'Quyền gửi tin nhắn nội bộ'),
  ('EDIT_OWN_PROFILE','Chỉnh sửa thông tin', 'NHANSU',   'Quyền chỉnh sửa thông tin cá nhân'),
  ('VIEW_ATTENDANCE_LOG','Xem nhật ký chấm công','CHAMCONG','Quyền xem nhật ký giờ đến/về')
ON CONFLICT (CODEPERM) DO NOTHING;

-- 9. Gán quyền mới cho Admin
INSERT INTO tb_USER_PERMISSION (IDUSER, IDPERM, GRANTED_BY)
SELECT 1, IDPERM, 1 FROM tb_PERMISSION
WHERE CODEPERM IN ('VIEW_MAILBOX','SEND_MAIL','EDIT_OWN_PROFILE','VIEW_ATTENDANCE_LOG')
ON CONFLICT (IDUSER, IDPERM) DO NOTHING;

-- 10. Trigger: Tự động gửi thư khi có QĐ thôi việc
CREATE OR REPLACE FUNCTION func_notify_thoiviec() RETURNS TRIGGER AS $$
DECLARE
    v_user_id INT;
    v_admin_id INT;
    v_hoten VARCHAR;
BEGIN
    SELECT u.IDUSER INTO v_user_id FROM tb_USER u WHERE u.MANV = NEW.MANV;
    SELECT IDUSER INTO v_admin_id FROM tb_USER WHERE ROLE = 'ADMIN' LIMIT 1;
    SELECT HOTEN INTO v_hoten FROM tb_NHANVIEN WHERE MANV = NEW.MANV;
    
    IF v_user_id IS NOT NULL AND v_admin_id IS NOT NULL THEN
        INSERT INTO tb_MAILBOX (SENDER_ID, RECEIVER_ID, SUBJECT, CONTENT, RELATED_TYPE, RELATED_ID)
        VALUES (v_admin_id, v_user_id,
            'Thông báo: Quyết định thôi việc ' || NEW.SOQD,
            'Kính gửi ' || v_hoten || ',' || chr(10) || 'Bạn có quyết định thôi việc số ' || NEW.SOQD || '. Ngày nghỉ: ' || NEW.NGAYNGHI || '. Lý do: ' || COALESCE(NEW.LYDO, 'Không ghi rõ') || '.',
            'THOI_VIEC', NEW.SOQD);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_notify_thoiviec ON tb_NHANVIEN_THOIVIEC;
CREATE TRIGGER trg_notify_thoiviec AFTER INSERT ON tb_NHANVIEN_THOIVIEC
FOR EACH ROW EXECUTE FUNCTION func_notify_thoiviec();

-- 11. Trigger: Tự động gửi thư khi có khen thưởng / kỷ luật
CREATE OR REPLACE FUNCTION func_notify_khenthuong() RETURNS TRIGGER AS $$
DECLARE
    v_user_id INT;
    v_admin_id INT;
    v_hoten VARCHAR;
    v_loai_text VARCHAR;
BEGIN
    SELECT u.IDUSER INTO v_user_id FROM tb_USER u WHERE u.MANV = NEW.MANV;
    SELECT IDUSER INTO v_admin_id FROM tb_USER WHERE ROLE = 'ADMIN' LIMIT 1;
    SELECT HOTEN INTO v_hoten FROM tb_NHANVIEN WHERE MANV = NEW.MANV;
    
    v_loai_text := CASE WHEN NEW.LOAI = 1 THEN 'Khen thưởng' ELSE 'Kỷ luật' END;
    
    IF v_user_id IS NOT NULL AND v_admin_id IS NOT NULL THEN
        INSERT INTO tb_MAILBOX (SENDER_ID, RECEIVER_ID, SUBJECT, CONTENT, RELATED_TYPE, RELATED_ID)
        VALUES (v_admin_id, v_user_id,
            'Thông báo: ' || v_loai_text || ' - ' || COALESCE(NEW.SOQUYETDINH, 'N/A'),
            'Kính gửi ' || v_hoten || ',' || chr(10) || 'Bạn có quyết định ' || LOWER(v_loai_text) || '. Lý do: ' || COALESCE(NEW.LYDO, 'Không ghi rõ') || '.',
            CASE WHEN NEW.LOAI = 1 THEN 'KHEN_THUONG' ELSE 'KY_LUAT' END,
            NEW.SOQUYETDINH);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_notify_khenthuong ON tb_KHENTHUONG_KYLUAT;
CREATE TRIGGER trg_notify_khenthuong AFTER INSERT ON tb_KHENTHUONG_KYLUAT
FOR EACH ROW EXECUTE FUNCTION func_notify_khenthuong();

-- 12. Cập nhật Admin user (MACTY = null nghĩa là admin tổng)
UPDATE tb_USER SET IS_FIRST_LOGIN = FALSE WHERE ROLE = 'ADMIN';
