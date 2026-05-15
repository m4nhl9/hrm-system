import pool from './config/db.js';

async function createTables() {
  console.log('🔄 Creating biến động tables...\n');

  const queries = [
    `CREATE TABLE IF NOT EXISTS tb_DIEUCHUYEN (
      soqd VARCHAR(50) PRIMARY KEY,
      ngay DATE,
      manv INTEGER REFERENCES tb_NHANVIEN(MANV),
      idpb_cu INTEGER,
      idpb_moi INTEGER,
      idbp_cu INTEGER,
      idbp_moi INTEGER,
      lydo TEXT,
      ghichu TEXT,
      trang_thai VARCHAR(20) DEFAULT 'NHAP',
      chuky_nguoilap TEXT,
      chuky_nguoiduyet TEXT,
      chuky_nhanvien TEXT,
      ngay_duyet TIMESTAMP,
      nguoiduyet_id INTEGER,
      noidung_bangiao TEXT,
      nguoitao_id INTEGER,
      ngay_tao TIMESTAMP DEFAULT NOW()
    )`,

    `CREATE TABLE IF NOT EXISTS tb_NANGLUONG (
      soqd VARCHAR(50) PRIMARY KEY,
      ngayky DATE,
      ngaylenluong DATE,
      manv INTEGER REFERENCES tb_NHANVIEN(MANV),
      hesoluong_cu NUMERIC(8,2),
      hesoluong_moi NUMERIC(8,2),
      lydo TEXT,
      trang_thai VARCHAR(20) DEFAULT 'NHAP',
      chuky_nguoilap TEXT,
      chuky_nguoiduyet TEXT,
      ngay_duyet TIMESTAMP,
      nguoiduyet_id INTEGER,
      nguoitao_id INTEGER,
      ngay_tao TIMESTAMP DEFAULT NOW()
    )`,

    `CREATE TABLE IF NOT EXISTS tb_THOIVIEC (
      soqd VARCHAR(50) PRIMARY KEY,
      ngaynopdon DATE,
      ngaynghi DATE,
      manv INTEGER REFERENCES tb_NHANVIEN(MANV),
      lydo TEXT,
      ghichu TEXT,
      trang_thai VARCHAR(20) DEFAULT 'NHAP',
      chuky_nguoilap TEXT,
      chuky_nguoiduyet TEXT,
      chuky_nhanvien TEXT,
      chuky_lamchung TEXT,
      ngay_duyet TIMESTAMP,
      nguoiduyet_id INTEGER,
      noidung_bangiao TEXT,
      taisan_bangiao TEXT,
      nguoitao_id INTEGER,
      ngay_tao TIMESTAMP DEFAULT NOW()
    )`,

    `CREATE TABLE IF NOT EXISTS tb_KHENTHUONGKYLUAT (
      id SERIAL PRIMARY KEY,
      soquyetdinh VARCHAR(50),
      loai INTEGER DEFAULT 1,
      lydo TEXT,
      ngay DATE,
      manv INTEGER REFERENCES tb_NHANVIEN(MANV),
      sotien NUMERIC(15,0) DEFAULT 0,
      trang_thai VARCHAR(20) DEFAULT 'NHAP',
      chuky_nguoilap TEXT,
      chuky_nguoiduyet TEXT,
      ngay_duyet TIMESTAMP,
      nguoiduyet_id INTEGER,
      nguoitao_id INTEGER,
      ngay_tao TIMESTAMP DEFAULT NOW()
    )`
  ];

  for (const q of queries) {
    try {
      await pool.query(q);
      const name = q.match(/tb_\w+/)?.[0] || 'unknown';
      console.log(`  ✅ ${name} created/exists`);
    } catch (err) {
      console.log(`  ❌ Error: ${err.message}`);
    }
  }

  // Verify
  const tables = ['tb_dieuchuyen', 'tb_nangluong', 'tb_thoiviec', 'tb_khenthuongkyluat', 'tb_ungvien', 'tb_giayto'];
  console.log('\n=== Verification ===');
  for (const t of tables) {
    const r = await pool.query(`SELECT COUNT(*) FROM information_schema.columns WHERE table_name = $1`, [t]);
    console.log(`  ${t}: ${r.rows[0].count} columns`);
  }

  console.log('\n✅ Done!');
  process.exit(0);
}

createTables();
