const { Pool } = require('pg');
require('dotenv').config();

// PostgreSQL 연결 풀 생성
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'coffee_order_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

// 연결 테스트
pool.on('connect', () => {
  console.log('데이터베이스에 성공적으로 연결되었습니다.');
});

pool.on('error', (err) => {
  console.error('예상치 못한 데이터베이스 오류:', err);
  // 서버가 종료되지 않도록 주석 처리
  // process.exit(-1);
});

// 연결 테스트 함수
const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('데이터베이스 연결 테스트 성공:', result.rows[0]);
    client.release();
    return true;
  } catch (error) {
    console.error('데이터베이스 연결 실패:', error.message);
    return false;
  }
};

module.exports = {
  pool,
  testConnection
};

