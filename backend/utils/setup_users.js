import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

const setupUsers = async () => {
  const password = '123';
  const hashedPassword = await bcrypt.hash(password, 10);

  const roles = [
    { username: 'admin', role: 'ADMIN', hoten: 'Quản trị viên' },
    { username: 'hr_user', role: 'HR', hoten: 'Trưởng phòng Nhân sự' },
    { username: 'manager_user', role: 'MANAGER', hoten: 'Quản lý bộ phận' },
    { username: 'staff_user', role: 'EMPLOYEE', hoten: 'Nhân viên văn phòng' }
  ];

  console.log('🚀 Bắt đầu tạo 4 tài khoản mẫu...');

  try {
    for (const user of roles) {
      // 1. Kiểm tra xem username đã tồn tại chưa
      const checkUser = await pool.query('SELECT IDUSER FROM tb_USER WHERE USERNAME = $1', [user.username]);
      
      if (checkUser.rows.length > 0) {
        console.log(`- Tài khoản [${user.username}] đã tồn tại, bỏ qua.`);
        continue;
      }

      // 2. Tạo nhân viên tương ứng
      const nvResult = await pool.query(
        'INSERT INTO tb_NHANVIEN (HOTEN, GIOITINH, DATHOIVIEC) VALUES ($1, $2, $3) RETURNING MANV',
        [user.hoten, true, false]
      );
      const manv = nvResult.rows[0].manv;

      // 3. Tạo tài khoản đăng nhập
      await pool.query(
        'INSERT INTO tb_USER (USERNAME, PASSWORD, MANV, ROLE) VALUES ($1, $2, $3, $4)',
        [user.username, hashedPassword, manv, user.role]
      );

      console.log(`✅ Đã tạo thành công: ${user.username} (Quyền: ${user.role})`);
    }

    console.log('\n✨ Hoàn thành! Bạn có thể đăng nhập bằng các tài khoản trên với mật khẩu: 123');
    process.exit();
  } catch (error) {
    console.error('❌ Lỗi khi tạo tài khoản:', error);
    process.exit(1);
  }
};

setupUsers();
