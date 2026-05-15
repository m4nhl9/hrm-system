import pool from './config/db.js';

async function test() {
  try {
    const nv = await pool.query('SELECT COUNT(*) FROM tb_NHANVIEN');
    console.log('Total Employees:', nv.rows[0].count);
    
    const hd = await pool.query('SELECT COUNT(*) FROM tb_HOPDONG');
    console.log('Total Contracts:', hd.rows[0].count);

    const cc = await pool.query('SELECT COUNT(*) FROM tb_BANGCONG_NV_CT');
    console.log('Total Attendance Records:', cc.rows[0].count);
    
    const bl = await pool.query('SELECT COUNT(*) FROM tb_BANGLUONG');
    console.log('Total Salary Records:', bl.rows[0].count);
    
    const kc = await pool.query('SELECT * FROM tb_KYCONG');
    console.log('Salary Periods:', kc.rows);
    
    process.exit(0);
  } catch (err) {
    console.error('Database Error:', err);
    process.exit(1);
  }
}

test();
