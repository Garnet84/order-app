# 커피 주문 앱 - 백엔드 서버

Express.js를 사용한 백엔드 서버입니다.

## 개발 환경 설정

### 필수 요구사항
- Node.js 18.0.0 이상
- npm 또는 yarn

### 설치 방법

1. 의존성 설치:
```bash
npm install
```

2. 환경 변수 설정:
```bash
cp .env.example .env
```

3. 개발 서버 실행:
```bash
npm run dev
```

4. 프로덕션 서버 실행:
```bash
npm start
```

## 프로젝트 구조

```
server/
├── server.js          # 서버 진입점
├── package.json       # 프로젝트 의존성
├── .env              # 환경 변수 (로컬)
├── .env.example      # 환경 변수 템플릿
└── README.md         # 프로젝트 문서
```

## 기술 스택

- **Node.js**: 런타임 환경
- **Express**: 웹 프레임워크
- **CORS**: Cross-Origin Resource Sharing
- **dotenv**: 환경 변수 관리

## API 엔드포인트 (예정)

- `GET /api/menus` - 메뉴 목록 조회
- `POST /api/orders` - 주문 생성
- `GET /api/orders/:orderId` - 주문 상세 조회

