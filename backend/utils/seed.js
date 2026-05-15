import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

const seedUser = async () => {
  try {
    const username = 'admin';
    const password = '123';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 1. Tạo nhân viên mẫu (nếu chưa có)
    const nvResult = await pool.query(
      'INSERT INTO tb_NHANVIEN (HOTEN, GIOITINH, DATHOIVIEC) VALUES ($1, $2, $3) RETURNING MANV',
      ['Administrator', true, false]
    );
    const manv = nvResult.rows[0].manv;

    // 2. Tạo tài khoản admin
    await pool.query(
      'INSERT INTO tb_USER (USERNAME, PASSWORD, MANV, ROLE) VALUES ($1, $2, $3, $4)',
      [username, hashedPassword, manv, 'ADMIN']
    );

    console.log('✅ Đã tạo tài khoản mẫu: admin / 123');
    process.exit();
  } catch (error) {
    console.error('❌ Lỗi seed dữ liệu:', error);
    process.exit(1);
  }
};

seedUser();
