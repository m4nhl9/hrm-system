// Script import v2 - chạy file SQL nguyên bản (không split)
import pg from 'pg';
import fs from 'fs';
import path from 'path';

const SUPABASE_HOST = 'aws-1-ap-northeast-1.pooler.supabase.com';
const SUPABASE_USER = 'postgres.ayqsfupzbyieihmvkhbc';
const SUPABASE_DB = 'postgres';
const SUPABASE_PORT = 5432;
const SUPABASE_PASSWORD = process.argv[2] || 'HrmDb2026!Secure';

const pool = new pg.Pool({
  user: SUPABASE_USER,
  host: SUPABASE_HOST,
  database: SUPABASE_DB,
  password: SUPABASE_PASSWORD,
  port: SUPABASE_PORT,
  ssl: { rejectUnauthorized: false },
});

async function runSqlFile(client, filePath, label) {
  const fullPath = path.resolve(import.meta.dirname, filePath);
  if (!fs.existsSync(fullPath)) {
    console.log(`⏭️ File không tồn tại: ${filePath}`);
    return;
  }
  
  console.log(`\n📄 Đang chạy: ${label}...`);
  const sql = fs.readFileSync(fullPath, 'utf-8');
  
  try {
    await client.query(sql);
    console.log(`   ✅ Thành công!`);
  } catch (err) {
    console.log(`   ⚠️ Lỗi: ${err.message.substring(0, 150)}`);
    // Nếu file lớn thất bại, thử chạy từng statement
    console.log(`   🔄 Thử chạy từng statement riêng lẻ...`);
    await runSqlStatements(client, sql);
  }
}

async function runSqlStatements(client, sql) {
  // Smart split: tách bằng dấu ; nhưng bỏ qua trong $$ blocks
  const statements = smartSplitSQL(sql);
  
  let success = 0, errors = 0;
  for (const stmt of statements) {
    if (!stmt.trim()) continue;
    try {
      await client.query(stmt);
      success++;
    } catch (err) {
      if (!err.message.includes('already exists') && 
          !err.message.includes('duplicate')) {
        errors++;
        if (errors <= 3) console.log(`      ⚠️ ${err.message.substring(0, 100)}`);
      }
    }
  }
  console.log(`   📊 ${success} thành công, ${errors} lỗi`);
}

function smartSplitSQL(sql) {
  // Tách SQL thông minh: xử lý $$ dollar-quoting
  const results = [];
  let current = '';
  let inDollarQuote = false;
  const lines = sql.split('\n');
  
  for (const line of lines) {
    // Bỏ qua comment-only lines
    const trimmed = line.trim();
    if (trimmed.startsWith('--') && !inDollarQuote) {
      continue;
    }
    
    // Kiểm tra $$ (toggle dollar-quote mode)
    const dollarMatches = (line.match(/\$\$/g) || []).length;
    if (dollarMatches % 2 !== 0) {
      inDollarQuote = !inDollarQuote;
    }
    
    current += line + '\n';
    
    // Nếu không trong $$ block và line kết thúc bằng ;
    if (!inDollarQuote && trimmed.endsWith(';')) {
      results.push(current.trim());
      current = '';
    }
  }
  
  if (current.trim()) results.push(current.trim());
  return results.filter(s => s.length > 0);
}

async function importDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🔌 Kết nối Supabase...');
    await client.query('SELECT 1');
    console.log('✅ Kết nối thành công!\n');
    
    // Drop all existing tables first (clean slate)
    console.log('🗑️ Xóa tables cũ (nếu có)...');
    const dropResult = await client.query(`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    `);
    for (const row of dropResult.rows) {
      try {
        await client.query(`DROP TABLE IF EXISTS "${row.tablename}" CASCADE`);
      } catch (e) { /* ignore */ }
    }
    console.log(`   ✅ Xóa ${dropResult.rows.length} tables cũ`);
    
    // Drop existing functions
    console.log('🗑️ Xóa functions cũ...');
    const funcResult = await client.query(`
      SELECT routine_name FROM information_schema.routines 
      WHERE routine_schema = 'public' AND routine_type = 'FUNCTION'
    `);
    for (const row of funcResult.rows) {
      try {
        await client.query(`DROP FUNCTION IF EXISTS "${row.routine_name}" CASCADE`);
      } catch (e) { /* ignore */ }
    }
    console.log(`   ✅ Xóa ${funcResult.rows.length} functions cũ`);
    
    // Drop existing views
    await client.query(`DROP VIEW IF EXISTS view_nhanvien_full CASCADE`);
    
    // 1. Schema setup
    await runSqlFile(client, '../database/database_setup.sql', 'Database Schema (tables, triggers, views)');
    
    // 2. Permission setup
    await runSqlFile(client, '../database/permission_setup.sql', 'Permission System');
    
    // 3. Migration v2
    await runSqlFile(client, '../database/migration_v2.sql', 'Migration V2 (mailbox, attendance log)');
    
    // 4. Data import
    await runSqlFile(client, '../database/hrm_data_export.sql', 'Data Import (nhân viên, users, permissions...)');
    
    // Kiểm tra kết quả cuối cùng
    console.log('\n📊 ===== KẾT QUẢ KIỂM TRA =====');
    const allTables = await client.query(`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename
    `);
    console.log(`📋 Tổng số tables: ${allTables.rows.length}`);
    
    const checks = [
      ['tb_nhanvien', 'Nhân viên'],
      ['tb_user', 'Users'],
      ['tb_permission', 'Permissions'],
      ['tb_phongban', 'Phòng ban'],
      ['tb_chucvu', 'Chức vụ'],
      ['tb_user_permission', 'User Permissions'],
      ['tb_hopdong', 'Hợp đồng'],
      ['tb_bangluong', 'Bảng lương'],
    ];
    
    for (const [table, label] of checks) {
      try {
        const r = await client.query(`SELECT count(*) as cnt FROM "${table}"`);
        console.log(`   ${label} (${table}): ${r.rows[0].cnt} rows`);
      } catch (e) {
        console.log(`   ${label} (${table}): ❌ không tồn tại`);
      }
    }
    
    console.log('\n🎉 IMPORT HOÀN TẤT!');
    
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

importDatabase();
