const express = require('express');
const cors = require('cors');
require('dotenv').config();

let testConnection;
try {
  const db = require('./config/db');
  testConnection = db.testConnection;
} catch (error) {
  console.warn('데이터베이스 모듈 로드 실패:', error.message);
  testConnection = async () => {
    console.warn('데이터베이스 연결이 설정되지 않았습니다.');
    return false;
  };
}

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정
app.use(cors()); // CORS 설정 (프론트엔드와 통신을 위해)
app.use(express.json()); // JSON 요청 본문 파싱
app.use(express.urlencoded({ extended: true })); // URL 인코딩된 요청 본문 파싱

// 기본 라우트
app.get('/', (req, res) => {
  res.json({ 
    message: '커피 주문 앱 백엔드 서버가 실행 중입니다.',
    version: '1.0.0'
  });
});

// API 라우트 (추후 추가 예정)
// app.use('/api/menus', require('./routes/menus'));
// app.use('/api/orders', require('./routes/orders'));

// 서버 시작
app.listen(PORT, async () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
  console.log(`http://localhost:${PORT}`);
  
  // 데이터베이스 연결 테스트 (실패해도 서버는 계속 실행)
  testConnection().catch(err => {
    console.warn('데이터베이스 연결에 실패했지만 서버는 계속 실행됩니다.');
    console.warn('데이터베이스 연결 정보를 확인해주세요.');
  });
});

