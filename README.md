# OKK — API Documentation & Developer Portal

> Bộ khung mã nguồn mở cho cổng tài liệu API và trải nghiệm nhà phát triển. README này là tài liệu kiến trúc và lộ trình triển khai; `index.html` là bản review tĩnh chạy trực tiếp trên GitHub Pages.

[![Static HTML](https://img.shields.io/badge/preview-static%20HTML-111111?style=flat-square)](./index.html)
[![License](https://img.shields.io/badge/license-CC0--1.0-blue?style=flat-square)](./LICENSE)

**Ngôn ngữ:** Tiếng Việt · **Trạng thái:** Architecture draft / Static preview · **Repository:** [zskbot/okk](https://github.com/zskbot/okk)

---

## 1. Tầm nhìn sản phẩm

OKK hướng tới một Developer Portal tập trung, nơi nhà phát triển có thể:

- Khám phá API theo nhóm dịch vụ và tìm kiếm theo endpoint, method hoặc mã lỗi.
- Đọc hướng dẫn tích hợp với request/response mẫu.
- Sao chép ví dụ cho cURL, JavaScript, Python và PHP.
- Thử request trong API Playground sau khi backend thật và chính sách CORS được cấu hình.
- Quản lý API key, hạn mức sử dụng, gói dịch vụ và webhook trong khu vực tài khoản.
- Theo dõi trạng thái dịch vụ và thông báo bảo trì.

### Nguyên tắc sản phẩm

1. **Docs-first:** tài liệu rõ ràng, có version, dễ review bằng Git.
2. **Static-first:** trang preview không cần build tool, database hoặc secret.
3. **API contract-first:** schema, lỗi và ví dụ phải khớp backend thực tế.
4. **Secure-by-default:** không đưa secret vào trình duyệt, repository hoặc log.
5. **Honest status:** phân biệt rõ tính năng đã triển khai, bản demo và kế hoạch.
6. **Progressive delivery:** phát triển theo từng giai đoạn; không bật billing hay production khi chưa có kiểm thử và phê duyệt.

## 2. Phạm vi bản hiện tại

| Thành phần | Trạng thái | Ghi chú |
|---|---|---|
| `README.md` | Architecture baseline | Kiến trúc, luồng triển khai, bảo mật và roadmap |
| `index.html` | Static preview | HTML/CSS/JS thuần, có thể mở trực tiếp hoặc publish Pages |
| API backend | Chưa triển khai | Không giả lập endpoint production |
| Database / Prisma | Thiết kế | Chỉ áp dụng khi chọn backend và PostgreSQL |
| Authentication / API keys | Thiết kế | Chưa có identity provider hoặc key service |
| Billing / payments | Chưa triển khai | Không ghi nhận thanh toán giả lập |
| API Playground | UI concept | Không gửi request đến máy chủ OKK trong bản preview |

> **Quan trọng:** giao diện preview không chứng minh API, authentication, database, thanh toán hoặc dịch vụ `okk.vn` đã tồn tại. Không dùng API key thật trong bản HTML tĩnh.

## 3. Kiến trúc mục tiêu

### 3.1 Sơ đồ hệ thống

```mermaid
flowchart LR
  DEV[Developer] --> DOCS[Static Docs / Web App]
  DOCS --> PUBLIC[Public Docs API]
  DOCS --> AUTH[Identity Provider]
  AUTH --> KEY[API Key Service]
  PUBLIC --> CORE[API Gateway]
  KEY --> CORE
  CORE --> APP[Domain Services]
  CORE --> LIMIT[Rate Limiter]
  APP --> DB[(PostgreSQL)]
  CORE --> OBS[Logs / Metrics / Traces]
  ADMIN[Admin Portal] --> CMS[Docs Management API]
  CMS --> DB
  BILL[Payment Provider] --> WEBHOOK[Verified Payment Webhook]
  WEBHOOK --> SUB[Subscription Service]
  SUB --> DB
```

### 3.2 Các lớp

- **Presentation:** tài liệu công khai, dashboard nhà phát triển và admin portal.
- **Identity:** đăng nhập, session, OAuth và phân quyền.
- **API Gateway:** xác thực key, quota, rate limit, request ID và routing.
- **Domain services:** các nhóm API nghiệp vụ độc lập.
- **Data:** PostgreSQL cho dữ liệu quan hệ; cache/queue chỉ bổ sung khi có nhu cầu đo được.
- **Observability:** structured logs, metrics, traces, health checks và audit trail.
- **External integrations:** nhà cung cấp OAuth, email, thanh toán và webhook.

### 3.3 Stack khuyến nghị

| Lớp | Lựa chọn ban đầu | Lý do |
|---|---|---|
| Static preview | HTML + CSS + Vanilla JS | Không build, dễ review trên Pages |
| Web app khi mở rộng | Next.js App Router + TypeScript | Routing, SEO và server components |
| UI | CSS design tokens hoặc Tailwind | Nhất quán giao diện |
| Docs content | Markdown / MDX trong Git | Review qua pull request, versioning |
| Backend | Next.js Route Handlers hoặc NestJS | Chọn một backend chính, tránh chạy song song hai hệ thống |
| Database | PostgreSQL + Prisma | Quan hệ dữ liệu và migration có kiểm soát |
| Authentication | Auth.js hoặc OIDC provider | Không tự viết password/OAuth flow nếu không cần |
| Rate limit | Redis hoặc gateway-native limiter | Atomic counters, TTL và kiểm soát burst |
| Hosting preview | GitHub Pages | Phục vụ HTML tĩnh |
| Hosting API | Chọn riêng sau khi xác định tải và runtime | GitHub Pages không chạy backend |

**Ranh giới quan trọng:** GitHub Pages chỉ host static assets. API, database, OAuth callback và webhook phải chạy ở dịch vụ server-side riêng.

## 4. Cấu trúc repository đề xuất

Bản preview hiện tại chỉ cần hai file chính. Khi bước sang ứng dụng đầy đủ, có thể mở rộng theo cấu trúc sau:

```text
okk/
├── README.md
├── index.html
├── LICENSE
├── docs/
│   ├── architecture/
│   │   ├── system-overview.md
│   │   ├── security.md
│   │   └── decisions/
│   ├── guides/
│   │   ├── quickstart.md
│   │   └── authentication.md
│   └── api/
│       └── v1/
├── app/                       # Next.js web application (phase 2+)
│   ├── (public)/
│   ├── dashboard/
│   ├── admin/
│   └── api/
├── src/
│   ├── modules/
│   │   ├── identity/
│   │   ├── api-keys/
│   │   ├── catalog/
│   │   ├── gateway/
│   │   ├── billing/
│   │   └── audit/
│   └── shared/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── .github/
    └── workflows/
```

Không tạo các thư mục backend trống hoặc khai báo tính năng là hoàn thành trước khi có implementation và test tương ứng.

## 5. Lộ trình triển khai theo từng bước

### Phase 0 — Repository & preview baseline

- [x] Kiểm tra repository, branch mặc định và license hiện tại.
- [x] Chuẩn hóa tài liệu kiến trúc trong README.
- [x] Xây dựng `index.html` tĩnh để review giao diện.
- [ ] Review thay đổi qua Draft Pull Request.
- [ ] Bật GitHub Pages sau khi xác nhận nguồn deploy và branch phù hợp.

**Exit criteria:** trang preview tải được trên desktop/mobile; không cần secret; không có request ghi dữ liệu.

### Phase 1 — API contract & documentation

- [ ] Chốt danh mục service, endpoint, method và version.
- [ ] Viết OpenAPI 3.1 contract cho từng endpoint.
- [ ] Chuẩn hóa request headers, query, body, response và error envelope.
- [ ] Có ví dụ cURL/JavaScript/Python/PHP được kiểm tra với contract.
- [ ] Thiết lập quy trình review tài liệu qua pull request.

**Exit criteria:** mọi endpoint public có owner, version, schema và ví dụ hợp lệ.

### Phase 2 — Documentation application

- [ ] Chọn Next.js hoặc framework tương đương; không duy trì hai frontend chồng lấn.
- [ ] Tạo docs navigation, search index và trang chi tiết API.
- [ ] Render Markdown/MDX đã kiểm soát; sanitize nội dung không tin cậy.
- [ ] Thêm version selector và trang changelog.
- [ ] Tạo accessibility, responsive và SEO checks.

### Phase 3 — Identity & developer accounts

- [ ] Tích hợp OIDC/Auth.js hoặc nhà cung cấp identity.
- [ ] Xác thực session ở server-side và kiểm tra quyền trên từng route.
- [ ] Dashboard hiển thị usage lấy từ dữ liệu thực.
- [ ] Không lưu password dạng plaintext; ưu tiên managed identity.
- [ ] Kiểm tra CSRF, session rotation, account recovery và audit events.

### Phase 4 — API key & gateway

- [ ] Sinh key bằng CSPRNG với entropy đủ lớn.
- [ ] Chỉ hiển thị raw key đúng một lần khi tạo.
- [ ] Lưu hash có salt/pepper phù hợp; không lưu raw key.
- [ ] Hỗ trợ revoke, rotate, expiry và scope tối thiểu.
- [ ] Rate limit theo key/user/IP với counter atomic và response headers.
- [ ] Ghi request ID, latency, status code; redact credential khỏi log.

### Phase 5 — Database & admin content management

- [ ] Tạo Prisma schema và migration sau khi chốt data ownership.
- [ ] Thêm CRUD category/document có authorization.
- [ ] Draft → review → publish; có version và rollback.
- [ ] Validate JSON schema trước khi publish.
- [ ] Audit mọi thay đổi quản trị.

### Phase 6 — Billing & subscription (sau cùng)

- [ ] Chốt pricing, quota, thuế và điều khoản.
- [ ] Tạo payment intent phía server qua payment provider.
- [ ] Chỉ kích hoạt subscription sau webhook đã xác minh chữ ký.
- [ ] Xử lý idempotency, retry, refund, dispute và reconciliation.
- [ ] Không nhận `userId`, `planId` hoặc trạng thái thanh toán từ client làm nguồn sự thật.

### Phase 7 — Release readiness

- [ ] Unit, integration, contract và end-to-end tests.
- [ ] SAST/dependency scan, secret scan và threat model.
- [ ] Load test gateway, rate limit và database.
- [ ] Backup/restore drill, migration rollback và incident runbook.
- [ ] Staging sign-off trước khi production release.

## 6. Data model — bản thiết kế

Đây là các thực thể logic, chưa phải schema đã migrate:

| Entity | Trường cốt lõi | Quy tắc |
|---|---|---|
| User | id, email, displayName, role, createdAt | email unique; role kiểm tra server-side |
| ApiKey | id, userId, name, keyHash, prefix, scopes, expiresAt, revokedAt | không lưu raw key |
| Plan | id, code, name, quota, rateLimit, features | quota và giới hạn có version |
| Subscription | id, userId, planId, status, periodStart, periodEnd | trạng thái chỉ đổi từ server |
| Category | id, name, slug, sortOrder | slug unique |
| DocPage | id, categoryId, title, slug, version, method, path, content, publishedAt | nội dung có version |
| UsageEvent | id, keyId, requestId, route, statusCode, latencyMs, occurredAt | không lưu credential/body nhạy cảm |
| AuditEvent | id, actorId, action, target, metadata, occurredAt | append-only, hạn chế PII |
| PaymentEvent | id, provider, providerEventId, type, verifiedAt | providerEventId unique để chống xử lý lặp |

### Quan hệ chính

- User 1—N ApiKey.
- User 1—N Subscription theo lịch sử; chỉ một subscription hiệu lực theo policy.
- Plan 1—N Subscription.
- Category 1—N DocPage.
- ApiKey 1—N UsageEvent.
- Actor 1—N AuditEvent.

### Các ràng buộc dữ liệu

- Dùng foreign key và unique constraints trong database.
- Dùng transaction cho thay đổi liên quan nhiều bảng.
- Không tin dữ liệu quyền hạn từ client.
- Không ghi API key, password, payment secret hoặc access token vào log.
- Dùng migration có review; không sửa schema production thủ công.

## 7. API conventions

### Versioning

Ưu tiên prefix rõ ràng: `/v1/...`. Breaking change tạo version mới hoặc có migration policy công bố.

### Request headers

| Header | Ý nghĩa |
|---|---|
| `Authorization: Bearer <API_KEY>` | Credential của API client; chỉ gửi qua HTTPS |
| `Content-Type: application/json` | Kiểu payload |
| `Accept: application/json` | Kiểu response |
| `X-Request-Id` | Correlation ID do client gửi hoặc gateway tạo |

### Response envelope đề xuất

```json
{
  "data": {
    "id": "resource_123"
  },
  "meta": {
    "requestId": "req_abc123"
  }
}
```

### Error envelope đề xuất

```json
{
  "error": {
    "code": "INVALID_ARGUMENT",
    "message": "The request payload is invalid.",
    "requestId": "req_abc123",
    "details": []
  }
}
```

### HTTP status

| Status | Sử dụng |
|---|---|
| 200 / 201 / 204 | Thành công |
| 400 | Payload hoặc query không hợp lệ |
| 401 | Thiếu hoặc sai credential |
| 403 | Không đủ scope/quyền |
| 404 | Không tìm thấy tài nguyên |
| 409 | Conflict / idempotency conflict |
| 422 | Không thể xử lý dữ liệu hợp lệ về cú pháp |
| 429 | Vượt quota hoặc rate limit |
| 500 / 503 | Lỗi nội bộ / dịch vụ tạm thời không khả dụng |

## 8. Bảo mật và các lỗi cần tránh

1. **Không dùng API key demo hoặc hard-code key trong HTML.** Người dùng nhập credential trong browser vẫn có thể bị extension, XSS hoặc thiết bị xâm nhập lấy cắp.
2. **Không gửi secret qua GitHub Pages.** Static hosting không thể bảo vệ server secret.
3. **Không giả lập thanh toán thành công.** Subscription chỉ được cập nhật sau webhook có chữ ký hợp lệ, kiểm tra idempotency và đối soát.
4. **Không tin `userId` từ request body.** Lấy actor từ session đã xác minh.
5. **Không dùng `findUnique` với điều kiện tùy ý.** Prisma unique selector phải đúng unique key; kết hợp filter bằng `findFirst` hoặc unique lookup rồi kiểm tra trạng thái.
6. **Không khởi tạo PrismaClient cho mỗi request.** Dùng singleton phù hợp runtime/serverless connection pooling.
7. **Không cho phép SSRF tùy ý trong Playground.** Chỉ gọi endpoint allowlist; giới hạn scheme/host/redirect/timeout và response size.
8. **Không render MDX không tin cậy tùy tiện.** MDX có thể thực thi code; dùng pipeline an toàn và review publish.
9. **Không đưa PII hoặc body nhạy cảm vào analytics.** Có retention policy và redaction.
10. **Không đánh dấu service Operational nếu chưa có health check thực tế.**

## 9. API Playground — yêu cầu an toàn

Playground trong bản sản phẩm cần:

- Chỉ bật với endpoint thuộc allowlist và môi trường sandbox.
- Hiển thị rõ host đích, method và dữ liệu sắp gửi.
- Không lưu API key vào localStorage, URL, analytics hoặc error logs.
- Ưu tiên credential sandbox ngắn hạn, scope giới hạn.
- Có timeout, giới hạn kích thước request/response và rate limit.
- Có nút xóa credential và cảnh báo không dùng production key.
- Hiển thị request ID, status, latency và response đã redact.
- Tắt mặc định nếu endpoint chưa có contract hoặc chưa được đánh giá CORS.

Bản `index.html` hiện chỉ là UI preview; không có chức năng gọi API thật.

## 10. GitHub Pages — review tĩnh

1. Mở **Settings → Pages** trong repository.
2. Ở **Build and deployment**, chọn **Deploy from a branch**.
3. Chọn branch đã được phê duyệt và folder `/(root)`.
4. Save; chờ GitHub Actions/Pages build hoàn tất.
5. Kiểm tra URL được GitHub hiển thị trong Settings → Pages.

Đường dẫn dự kiến nếu Pages được bật ở root:

- Project site: `https://zskbot.github.io/okk/`
- File source: [index.html](./index.html)

URL Pages chỉ hoạt động sau khi repository đã cấu hình và deployment thành công. Không coi URL dự kiến là link live đã xác minh.

## 11. Local review

Không cần Node.js:

```bash
git clone https://github.com/zskbot/okk.git
cd okk
python3 -m http.server 8000
```

Mở `http://localhost:8000`.

Hoặc mở trực tiếp `index.html` trong trình duyệt. Không cần cài package và không cần secret.

## 12. Quy ước đóng góp

1. Tạo feature branch từ `main`.
2. Mỗi PR tập trung một mục tiêu nhỏ.
3. Cập nhật README/API contract cùng thay đổi code liên quan.
4. Thêm test hoặc bằng chứng kiểm thử.
5. Không commit secret, dữ liệu production hoặc file build không cần thiết.
6. Không merge hoặc deploy production trước khi review và CI đạt.

### Commit convention

- `docs: ...` — tài liệu
- `feat: ...` — tính năng
- `fix: ...` — sửa lỗi
- `test: ...` — kiểm thử
- `security: ...` — hardening bảo mật
- `refactor: ...` — tái cấu trúc

## 13. Definition of Done

Một module chỉ được xem là hoàn thành khi:

- [ ] Có yêu cầu và acceptance criteria.
- [ ] Có implementation thực, không phải mock được mô tả như production.
- [ ] Có contract/schema và tài liệu sử dụng.
- [ ] Có test tự động phù hợp.
- [ ] Có xử lý lỗi, logging và security review.
- [ ] Có bằng chứng staging/preview.
- [ ] Có rollback hoặc recovery plan nếu thay đổi dữ liệu.

## 14. License

Repository hiện khai báo **CC0-1.0** trong GitHub metadata và có file [LICENSE](./LICENSE). Hãy đọc license trước khi tái sử dụng tài sản bên thứ ba; license của repository không tự động cấp quyền cho nội dung hoặc dependency của bên ngoài.

---

## Next milestone

**Ưu tiên kế tiếp:** hoàn tất review giao diện tĩnh và xác nhận GitHub Pages root preview. Sau đó chốt OpenAPI contract cho nhóm endpoint đầu tiên trước khi bắt đầu backend, database hoặc authentication.
