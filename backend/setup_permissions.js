import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const runSQL = async () => {
    try {
        const sqlPath = path.join(__dirname, '../database/permission_setup.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        
        console.log('Đang chạy script phân quyền...');
        await pool.query(sql);
        console.log('✅ Đã tạo các bảng và dữ liệu phân quyền thành công!');
        
        process.exit(0);
    } catch (err) {
        console.error('❌ Lỗi khi chạy SQL:', err);
        process.exit(1);
    }
};

runSQL();
