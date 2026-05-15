// Script export database local → SQL file để import vào Supabase
import pg from 'pg';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function exportDatabase() {
  const client = await pool.connect();
  let sql = '';
  
  try {
    console.log('🔍 Đang kết nối database local...');
    
    // Lấy danh sách tất cả tables
    const tablesResult = await client.query(`
      SELECT tablename FROM pg_tables 
      WHERE schemaname = 'public' 
      ORDER BY tablename
    `);
    
    const tables = tablesResult.rows.map(r => r.tablename);
    console.log(`📋 Tìm thấy ${tables.length} tables:`, tables.join(', '));
    
    // Export từng table
    for (const table of tables) {
      console.log(`📤 Exporting table: ${table}...`);
      
      // Lấy toàn bộ data
      const dataResult = await client.query(`SELECT * FROM "${table}"`);
      
      if (dataResult.rows.length === 0) {
        console.log(`   ⏭️ Table ${table} trống, bỏ qua.`);
        continue;
      }
      
      console.log(`   ✅ ${dataResult.rows.length} rows`);
      
      // Lấy column names
      const columns = dataResult.fields.map(f => f.name);
      
      // Tạo INSERT statements
      sql += `\n-- ====== TABLE: ${table} (${dataResult.rows.length} rows) ======\n`;
      
      for (const row of dataResult.rows) {
        const values = columns.map(col => {
          const val = row[col];
          if (val === null || val === undefined) return 'NULL';
          if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
          if (typeof val === 'number') return val;
          if (val instanceof Date) return `'${val.toISOString()}'`;
          // Escape single quotes
          const strVal = String(val).replace(/'/g, "''");
          return `'${strVal}'`;
        });
        
        sql += `INSERT INTO "${table}" (${columns.map(c => `"${c}"`).join(', ')}) VALUES (${values.join(', ')}) ON CONFLICT DO NOTHING;\n`;
      }
    }
    
    // Reset sequences
    sql += '\n-- ====== RESET SEQUENCES ======\n';
    const seqResult = await client.query(`
      SELECT c.relname as seq_name, 
             t.relname as table_name,
             a.attname as column_name
      FROM pg_class c
      JOIN pg_depend d ON d.objid = c.oid
      JOIN pg_class t ON d.refobjid = t.oid
      JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = d.refobjsubid
      WHERE c.relkind = 'S'
      ORDER BY c.relname
    `);
    
    for (const seq of seqResult.rows) {
      sql += `SELECT setval('"${seq.seq_name}"', COALESCE((SELECT MAX("${seq.column_name}") FROM "${seq.table_name}"), 1));\n`;
    }
    
    // Ghi file
    const outputPath = '../database/hrm_data_export.sql';
    fs.writeFileSync(outputPath, sql, 'utf-8');
    console.log(`\n✅ Export hoàn tất! File: ${outputPath}`);
    console.log(`📊 Kích thước: ${(Buffer.byteLength(sql, 'utf-8') / 1024).toFixed(1)} KB`);
    
  } catch (err) {
    console.error('❌ Lỗi:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

exportDatabase();
