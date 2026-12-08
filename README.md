# AutoLux — sàn thương mại điện tử phụ kiện nội thất ô tô

Ứng dụng e-commerce full-stack: khách mua phụ kiện nội thất ô tô, đặt hàng, thanh toán VietQR
và chat trực tiếp với cửa hàng; admin quản lý sản phẩm, đơn hàng, nội dung và người dùng.

Backend là một REST API Spring Boot (Java 21) với phân quyền tới mức **permission**, frontend là
SPA React + TypeScript. Cùng một artifact chạy cho cả dev và prod, khác biệt chỉ đến từ config
bên ngoài (`application-dev.yaml` / `application-prod.yaml` + `.env.dev` / `.env.prod`).

## Những điểm đáng xem

### 1. Giỏ hàng kép: khách vãng lai và người đã đăng nhập

- Khách chưa đăng nhập có **session cart** (`SessionCartService`), người đã đăng nhập có giỏ trong
  database (`CartService`).
- Khi đăng nhập, `CartSyncService` gộp session cart vào giỏ DB: lọc trước các sản phẩm đã bị xoá
  để không truy vấn từng id trong vòng lặp, một item hỏng **không** làm hỏng cả lần đăng nhập,
  và session cart được xoá sau khi gộp để không sync lại.

### 2. Vòng đời đơn hàng có kiểm kho và hoàn kho

- Tạo đơn: kiểm tồn kho từng dòng trước khi ghi, rồi trừ kho trong cùng transaction;
  thiếu hàng → từ chối cả đơn.
- Huỷ đơn: **hoàn kho** lại đúng số lượng từng `OrderDetail`.
- Thay đổi đơn phát event nội bộ (`OrderEventProducer` qua `ApplicationEventPublisher`);
  `OrderNotificationConsumer` xử lý **bất đồng bộ** → tạo notification và gửi email, không chặn
  response của người đặt hàng.

### 3. Thanh toán payOS — webhook không xử lý trùng

- `PayosGateway` tạo payment link VietQR; `PaymentController` nhận webhook của payOS, xác thực
  bằng **HMAC-SHA256** tính từ Checksum Key trên chính body (không tin IP hay header).
- `PaymentRecorder` **idempotent**: `existsByReferenceCode` chặn cùng một giao dịch được ghi
  hai lần (payOS có thể gọi lại webhook), và log cảnh báo nếu đơn đã `PAID` lại nhận thêm tiền.

### 4. Auth và phân quyền

- JWT access/refresh token; token đã thu hồi lưu ở `InvalidatedToken`.
- RBAC tới mức permission: quyền của mỗi role cache trong **Redis** dưới dạng set
  `role:<ROLE>:perms` (`RolePermissionRepository`), `RolePermissionAuthoritiesConverter` nạp
  chúng vào authorities của request → endpoint chỉ cần khai báo permission cần thiết.
- **Google OAuth2** (`GoogleAuthService`) tự liên kết với tài khoản email đã có thay vì tạo
  trùng người dùng.
- Khôi phục mật khẩu bằng **OTP qua email**, phiên reset lưu trong Redis
  (`ResetPasswordSession`) có TTL và giới hạn số lần thử.

### 5. Tìm kiếm sản phẩm bằng JPA Specification

`ProductSpecification` ghép predicate động trong một truy vấn duy nhất: keyword (tên +
mô tả, không phân biệt hoa thường), danh mục, thương hiệu, khoảng giá, còn hàng / hết hàng —
không cần viết tổ hợp query cho từng bộ lọc.

### 6. Realtime: live chat và thông báo

- **Live chat WebSocket/STOMP**: handshake `/ws/**` để public (SockJS không gửi được header
  `Authorization`), việc xác thực đặt ở tầng STOMP — `StompAuthChannelInterceptor` đọc
  `Authorization` ở frame `CONNECT`, token sai thì từ chối kết nối, không có token thì là
  **khách chat không đăng nhập**.
- **SSE** (`SseEmitterService`) đẩy thông báo đơn hàng / hội thoại cho admin và khách.

### 7. Vận hành

- **Flyway** quản lý schema và seed role/permission, chạy khi backend khởi động.
- Ảnh sản phẩm/nội dung upload qua backend lên **Cloudinary** — secret không bao giờ xuống
  frontend; `vite.config.ts` chỉ nạp biến có tiền tố `VITE_` từ `.env.dev` dùng chung ở thư mục gốc,
  nên các secret không tiền tố trong cùng file không thể lọt vào bundle.
- **328 test JUnit** trên backend; CI dùng `dorny/paths-filter` để chỉ chạy job backend hoặc
  frontend theo phần repo bị thay đổi, và tự huỷ lần chạy cũ khi push liên tiếp.
- Xử lý lỗi tập trung bằng global exception handler với bộ mã lỗi thống nhất.

## Kiến trúc

```
                   ┌───────────────────────────────────────┐
  Browser ───────► │ frontend  React + TS + Vite :3000     │
                   │ proxy /api → backend                  │
                   └──────────┬────────────────┬───────────┘
                     REST+SSE │                │ WebSocket / STOMP
                   ┌──────────▼────────────────▼───────────┐
                   │ backend  Spring Boot :8082/api/v1      │
                   │ auth & RBAC · cart · order · payment   │
                   │ product/post/service/banner · live chat│
                   └───┬───────────┬───────────┬───────────┘
                       │           │           │
         PostgreSQL ◄──┘           │           └──► Cloudinary (ảnh)
         (Flyway)                  │                payOS (VietQR + webhook)
                                   │                Brevo SMTP (email)
                        Redis ◄────┘                Google OAuth2
             role perms · token · reset session
```

## Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query |
| Backend | Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA, WebSocket/STOMP, SSE |
| Dữ liệu | PostgreSQL 16, Redis 7.4, Flyway |
| Tích hợp | payOS, Google OAuth2, Cloudinary, Brevo SMTP |
| Vận hành | Docker Compose, Nginx, GitHub Actions |

## Chạy thử

Cần: Docker + Docker Compose, JDK 21, Node.js 22 (18+ vẫn chạy được). Maven không cần cài
riêng — backend có Maven Wrapper.

### 1. Cấu hình môi trường

```bash
cp .env.dev.example .env.dev      # Windows: Copy-Item .env.dev.example .env.dev
```

Tối thiểu cần điền trước lần chạy đầu:

```dotenv
POSTGRES_PASSWORD=your_strong_database_password
REDIS_PASSWORD=your_strong_redis_password
JWT_SIGNER_KEY=your_random_secret_key      # openssl rand -base64 48
ADMIN_PASSWORD=your_initial_admin_password
```

Brevo SMTP, Google OAuth2, Cloudinary và payOS chỉ cần khi dùng tính năng tương ứng. Với Brevo
dùng **SMTP login + SMTP key** (không phải API key) và đặt `MAIL_FROM_EMAIL` là sender/domain đã
xác minh. Không commit `.env.dev` hay bất kỳ secret nào.

### 2. Khởi động

```bash
./run.sh                          # Linux/macOS — backend + frontend in log chung terminal
./run.sh --only infra,backend     # chạy từng phần
./run.sh --only frontend --skip-install
./run.sh --stop                   # dừng hạ tầng Docker
```

```powershell
.\run.ps1                         # Windows — mở backend/frontend ở cửa sổ riêng
.\run.ps1 -Only infra
.\run.ps1 -SkipInstall
.\run.ps1 -Stop
```

Script khởi động PostgreSQL + Redis bằng Docker Compose (`--profile infra`), rồi chạy Spring Boot
và Vite. Profile `dev` là mặc định nên `mvnw spring-boot:run` không cần truyền thêm gì.

### 3. Địa chỉ

| Dịch vụ | Địa chỉ |
| --- | --- |
| Giao diện web | <http://localhost:3000> |
| REST API | <http://localhost:8082/api/v1> |
| Swagger UI | <http://localhost:8082/api/v1/swagger-ui.html> |
| OpenAPI JSON | <http://localhost:8082/api/v1/v3/api-docs> |
| Health check | <http://localhost:8082/api/v1/actuator/health> |
| RedisInsight (tuỳ chọn) | <http://localhost:5540> |

Tài khoản quản trị đầu tiên lấy từ `ADMIN_USERNAME` (mặc định `admin`) và `ADMIN_PASSWORD` trong
`.env.dev`, và chỉ được tạo khi database chưa có admin tương ứng. Bật thêm RedisInsight:

```bash
docker compose --env-file .env.dev --profile infra --profile tools up -d
```

## Biến môi trường

Toàn bộ cấu hình dev nằm trong `.env.dev` ở thư mục gốc — cùng một file cho docker-compose,
backend và frontend. Danh sách đầy đủ kèm chú thích: [`.env.dev.example`](.env.dev.example).

| Nhóm biến | Mục đích |
| --- | --- |
| `POSTGRES_*`, `DB_*` | Kết nối PostgreSQL |
| `REDIS_*` | Kết nối và xác thực Redis |
| `JWT_*` | Ký access token và refresh token |
| `ADMIN_*` | Khởi tạo tài khoản quản trị đầu tiên |
| `MAIL_*` | Gửi email qua SMTP |
| `GOOGLE_*` | Xác thực Google OAuth2 ở backend |
| `CLOUDINARY_*` | Lưu trữ ảnh sản phẩm và nội dung |
| `PAYOS_*` | Tạo link thanh toán và xác thực webhook |
| `VITE_*` | Cấu hình công khai được nhúng vào frontend |

> Mọi biến tiền tố `VITE_` đều có thể xuất hiện trong bundle JavaScript gửi tới trình duyệt.
> Tuyệt đối không đặt mật khẩu, API secret hay private key ở các biến này.

## Cấu trúc dự án

```text
auto-accessories-store/
├── backend/                     # Spring Boot API
│   └── src/main/java/app/store/
│       ├── controller/          # product, cart, session-cart, order, payment, auth,
│       │                        # role/permission, post, service, banner, chat, notification
│       ├── service/             # Cart & CartSync, Order, Payos, PaymentRecorder, Google,
│       │                        # ResetPassword, Cloudinary, SseEmitter, Permission...
│       ├── specification/       # ProductSpecification (tìm kiếm động)
│       ├── config/              # Security, Redis, WebSocket + STOMP auth, Payos, Cloudinary
│       ├── entity/              # Product, Order, Cart, Payment, Role, Permission, Conversation...
│       └── seed/                # dữ liệu khởi tạo cho dev
│   └── src/main/resources/db/migration/   # Flyway
├── frontend/                    # React + TypeScript + Vite
│   └── src/features/            # products, cart, orders, auth, admin, inbox, posts, services...
├── docs/                        # test, deploy, CI/CD, global exception handler
├── docker-compose.yml           # hạ tầng dev
├── docker-compose.prod.yml      # stack production
└── run.sh / run.ps1             # script khởi động dev
```

## Kiểm thử

```bash
cd backend && ./mvnw test        # Windows: .\mvnw.cmd test

cd frontend
npm ci && npm run typecheck && npm run lint && npm run build
```

## Tài liệu

- [Hướng dẫn kiểm thử](docs/TESTING.md) · [Triển khai lên VPS](docs/DEPLOY.md) ·
  [Quy trình CI/CD](docs/CI-CD.md) · [Xử lý lỗi toàn cục](docs/GLOBAL_EXCEPTION_HANDLER.md)
- [Giỏ hàng](backend/src/docs/CART.md) · [Thanh toán payOS](backend/src/docs/PAYMENT.md) ·
  [Đăng nhập Google](backend/src/docs/GOOGLE_LOGIN.md) · [Live chat](backend/src/docs/LIVECHAT.md) ·
  [Thông báo](backend/src/docs/NOTIFICATION.md) · [Dịch vụ chuyên nghiệp](backend/src/docs/SERVICES.md) ·
  [Quy ước mã lỗi](backend/src/docs/ERROR_CODES.md)
- [Kiến trúc frontend](frontend/ARCHITECTURE.md)

Triển khai production: không dùng `.env.dev`, tạo `.env.prod` từ `.env.prod.example` và làm theo
[tài liệu deploy](docs/DEPLOY.md).
