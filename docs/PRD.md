# 커피 주문 앱

## 1. 프로젝트 개요

### 1.1 프로젝트명
커피 주문 앱

### 1.2 프로젝트 목적
사용자가 커피 메뉴를 주문하고, 관리자가 주문을 관리할 수 있는 간단한 풀스택 웹 앱

### 1.3 개발 범위
 - [주문하기 화면](./PRD-주문하기-화면.md)(메뉴 선택 및 장바구니 기능)
 - [관리자 화면](./PRD-관리자-화면.md)(재고 관리 및 주문 상태 관리)
 - 데이터를 생성/조회/수정/삭제할 수 있는 기능

## 2. 기술 스택
 - 프런트앤드 : HTML, CSS, 리액트, 자바스크립트
 - 백엔드 : Node.js,Express
 - 데이터베이스 : PostgreSQL

## 3. 기본 사항
 - 프런트엔드와 백엔드를 따로 개발
 - 기본적인 웹 기술만 사용
 - 학습 목적이므로 사용자 인증이나 결제 기능은 제외
 - 메뉴는 커피 메뉴만 있음

---

## 4. 백엔드 PRD

### 4.1 목적
주문하기·관리자 화면이 사용할 REST API와 PostgreSQL 데이터 모델을 정의한다.  
프런트엔드는 이 API를 통해 메뉴 조회, 주문 생성, 재고 변경, 주문 조회를 수행한다.

### 4.2 데이터 모델

#### Menus (메뉴)
커피 메뉴 정보를 저장한다.

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | SERIAL PK | 메뉴 ID |
| name | VARCHAR | 커피 이름 (예: 아메리카노(ICE)) |
| description | TEXT | 설명 |
| price | INTEGER | 기본 가격 (원) |
| image_url | VARCHAR | 이미지 경로/URL |
| stock | INTEGER | 재고 수량 (0 이상) |

#### Options (옵션)
메뉴에 연결되는 추가 옵션을 저장한다.

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | SERIAL PK | 옵션 ID |
| menu_id | INTEGER FK → Menus.id | 연결한 메뉴 |
| name | VARCHAR | 옵션 이름 (예: 샷 추가) |
| price | INTEGER | 옵션 가격 (원) |

- 한 메뉴에 여러 옵션이 연결될 수 있다. (1:N)
- 예시: 샷 추가(+500원), 시럽 추가(+0원)

#### Orders (주문)
주문 헤더 정보를 저장한다.

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | SERIAL PK | 주문 ID |
| created_at | TIMESTAMP | 주문일시 |
| status | VARCHAR | 주문 상태 (`accepted` / `preparing` / `completed`) |
| total_amount | INTEGER | 주문 총 금액 |

- 주문 생성 시 기본 상태는 `accepted` (주문 접수)이다.

#### OrderItems (주문 내용)
주문에 포함된 메뉴·수량·옵션·금액을 저장한다.  
Orders와 1:N 관계이다.

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | SERIAL PK | 주문 항목 ID |
| order_id | INTEGER FK → Orders.id | 주문 ID |
| menu_id | INTEGER FK → Menus.id | 메뉴 ID |
| menu_name | VARCHAR | 주문 시점의 메뉴 이름 |
| quantity | INTEGER | 수량 |
| options | JSONB / TEXT | 선택한 옵션 목록 (예: `["샷 추가"]`) |
| unit_price | INTEGER | 항목 단가 (기본가 + 옵션 추가금) |
| line_total | INTEGER | 항목 금액 (단가 × 수량) |

```mermaid
erDiagram
  Menus ||--o{ Options : has
  Menus ||--o{ OrderItems : referenced_by
  Orders ||--o{ OrderItems : contains
  Menus {
    int id
    string name
    string description
    int price
    string image_url
    int stock
  }
  Options {
    int id
    int menu_id
    string name
    int price
  }
  Orders {
    int id
    timestamp created_at
    string status
    int total_amount
  }
  OrderItems {
    int id
    int order_id
    int menu_id
    string menu_name
    int quantity
    json options
    int unit_price
    int line_total
  }
```

### 4.3 데이터 스키마를 위한 사용자 흐름

1. **메뉴 조회**  
   Menus(및 Options) 내용을 가져와 브라우저 주문하기 화면에 표시한다.  
   Menus의 재고 수량(`stock`)은 관리자 화면의 재고 현황에 표시한다.

2. **장바구니 담기**  
   사용자가 앱 화면에서 커피 메뉴와 옵션을 선택해 담는다.  
   선택 정보는 프런트엔드 장바구니에 표시된다. (아직 DB 저장 전)

3. **주문 저장**  
   장바구니에서 **주문하기**를 클릭하면 주문 정보를 Orders / OrderItems에 저장한다.  
   Orders에는 주문일시와 주문 내용(메뉴, 수량, 옵션, 금액)을 담는다.  
   저장과 함께 해당 메뉴의 재고(`Menus.stock`)를 주문 수량만큼 차감한다.

4. **관리자 주문 현황**  
   Orders 정보를 관리자 화면의 **주문 현황**에 표시한다.  
   - 기본 상태: **주문 접수** (`accepted`)  
   - **주문 접수** 상태에서 다음 단계로 진행하면 **제조 중** (`preparing`)  
   - 이후 **완료** (`completed`)로 상태가 변경된다.

```mermaid
flowchart LR
  A[Menus/Options 조회] --> B[주문하기 화면 표시]
  B --> C[장바구니에 담기]
  C --> D[주문하기 클릭]
  D --> E[Orders/OrderItems 저장]
  E --> F[Menus.stock 차감]
  E --> G[관리자 주문 현황 표시]
  G --> H[주문 접수]
  H --> I[제조 중]
  I --> J[완료]
```

### 4.4 API 설계

Base URL 예시: `http://localhost:3000/api`

#### 4.4.1 메뉴 목록 조회
주문하기 메뉴(화면)에 진입하면 DB에서 커피 메뉴 목록을 불러와 보여 준다.

- **Method / Path**: `GET /menus`
- **설명**: 메뉴 + 옵션 목록 조회. 관리자 화면에서는 같은 데이터로 재고도 표시한다.
- **응답 예시**

```json
[
  {
    "id": 1,
    "name": "아메리카노(ICE)",
    "description": "시원하고 깔끔한 아이스 아메리카노",
    "price": 4000,
    "imageUrl": "/images/americano-ice.jpg",
    "stock": 10,
    "options": [
      { "id": 1, "name": "샷 추가", "price": 500 },
      { "id": 2, "name": "시럽 추가", "price": 0 }
    ]
  }
]
```

#### 4.4.2 주문 생성
사용자가 커피를 선택하고 **주문하기** 버튼을 누르면 주문 정보를 DB에 저장한다.  
주문 정보에 따라 메뉴 재고도 함께 수정한다.

- **Method / Path**: `POST /orders`
- **요청 본문**

```json
{
  "items": [
    {
      "menuId": 1,
      "quantity": 1,
      "optionIds": [1]
    },
    {
      "menuId": 2,
      "quantity": 2,
      "optionIds": []
    }
  ]
}
```

- **처리 규칙**
  1. 메뉴/옵션 존재 여부 및 재고 충분 여부를 검증한다.
  2. 단가 = 메뉴 가격 + 선택 옵션 가격 합으로 계산한다.
  3. Orders, OrderItems를 저장한다. (`status = accepted`)
  4. 주문 수량만큼 `Menus.stock`을 차감한다.
  5. 재고가 부족하면 주문을 저장하지 않고 오류를 반환한다. (트랜잭션 권장)

- **성공 응답 예시** (`201 Created`)

```json
{
  "id": 1,
  "createdAt": "2024-07-31T13:00:00.000Z",
  "status": "accepted",
  "totalAmount": 12500,
  "items": [
    {
      "menuId": 1,
      "menuName": "아메리카노(ICE)",
      "quantity": 1,
      "options": ["샷 추가"],
      "unitPrice": 4500,
      "lineTotal": 4500
    },
    {
      "menuId": 2,
      "menuName": "아메리카노(HOT)",
      "quantity": 2,
      "options": [],
      "unitPrice": 4000,
      "lineTotal": 8000
    }
  ]
}
```

#### 4.4.3 주문 단건 조회
주문 ID를 전달하면 해당 주문 정보를 보여 준다.

- **Method / Path**: `GET /orders/:id`
- **설명**: 주문일시, 상태, 주문 내용(메뉴, 수량, 옵션, 금액)을 반환한다.
- **실패**: 주문이 없으면 `404 Not Found`

#### 4.4.4 부가 API (관리자 화면 연동)

| Method / Path | 설명 |
|---------------|------|
| `GET /orders` | 주문 목록 조회 (주문 현황) |
| `PATCH /orders/:id/status` | 주문 상태 변경 (`accepted` → `preparing` → `completed`) |
| `PATCH /menus/:id/stock` | 관리자 재고 +/- 반영 |

상태 변경 요청 예시:

```json
{ "status": "preparing" }
```

### 4.5 오류 응답 규칙

| HTTP 상태 | 상황 |
|-----------|------|
| 400 | 요청 본문 오류, 재고 부족, 잘못된 상태 전이 |
| 404 | 메뉴/주문 없음 |
| 500 | 서버 내부 오류 |

응답 예시:

```json
{
  "error": "재고가 부족합니다.",
  "menuId": 1
}
```

### 4.6 백엔드 개발 범위 / 제외 범위

**포함**
- Express API 서버
- PostgreSQL 테이블 생성 및 초기 메뉴/옵션 시드 데이터
- 메뉴 조회, 주문 생성(재고 차감 포함), 주문 조회
- (관리자) 주문 목록·상태 변경, 재고 수정

**제외**
- 사용자 인증/인가
- 결제(PG) 연동
- 실시간 알림(WebSocket)
