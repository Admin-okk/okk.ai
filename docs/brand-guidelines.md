# OPECLAX.AI Brand Guidelines

## 1. Brand essence

**OPECLAX.AI** là open developer infrastructure: một developer portal và API platform giúp đội ngũ đọc contract, tạo identity, phát hành API keys, quan sát usage và cộng tác quanh tài liệu.

Định vị: **Read the contract. Ship with signals.**

Tính cách thương hiệu: **precise, open, signal-led**. OPECLAX.AI không hứa hẹn production gateway, billing hay OAuth/OIDC nếu repository chưa cung cấp các capability đó. Ngôn ngữ thương hiệu ưu tiên sự rõ ràng, có bằng chứng và gần với workflow của developer.

## 2. Logo concept

Mark OPECLAX.AI là một **hộp lưu trữ mở** với một **tia sáng AI** ở trung tâm.

- Hộp mở: documentation catalogue, API contract và repository mở để developer có thể đọc, kiểm tra và đóng góp.
- Hình lập phương: storage và cấu trúc dữ liệu có thể truy cập theo lớp.
- Tia sáng: AI-assisted workflow, tín hiệu quan sát được và khoảnh khắc từ contract đến action.
- Khe mở phía trên: một hệ thống không đóng kín; OPECLAX.AI ưu tiên open source, auditability và khả năng mở rộng.

Mark được thiết kế bằng SVG hình học, không phụ thuộc font và có thể dùng cho app icon, favicon, web header, social banner và tài liệu.

## 3. Logo family

| Asset | Use |
| --- | --- |
| `okk-mark.svg` | Mark chính trên nền sáng hoặc nền tối có contrast tốt |
| `okk-lockup.svg` | Lockup ngang chính cho website, docs và tài liệu |
| `okk-lockup-light.svg` | Lockup sáng trên nền ink/dark |
| `okk-monochrome.svg` | In ấn, watermark, môi trường một màu |
| `okk-favicon.svg` | Favicon, app icon, avatar và các kích thước nhỏ |
| `okk-social-banner.svg` | Open Graph, GitHub social preview và banner giới thiệu |

### Clear space

Giữ khoảng trống tối thiểu bằng chiều rộng của một cạnh hộp mark quanh toàn bộ logo. Không đặt logo sát mép card, ảnh hoặc chữ.

### Không được làm

Không kéo dãn mark, đổi góc tia sáng, thêm shadow nặng, đặt mark lên nền thiếu contrast, thay wordmark bằng font khác hoặc ghép logo với slogan trong một lockup mới.

## 4. Color system

| Token | Hex | Ý nghĩa |
| --- | --- | --- |
| Ink black | `#0A0A0C` | Nền console, sự tập trung và độ sâu kỹ thuật |
| Cobalt | `#2B5BFF` | Contract, liên kết, discovery và hành động chính |
| Electric violet | `#8A2BE2` | AI, experimentation và lớp intelligence |
| Mint signal | `#65BB8A` | Tín hiệu thành công, hoạt động và trạng thái đáng tin |
| Soft white | `#F0F0F5` | Nền sáng, tài liệu và các surface cần độ đọc cao |

Màu mint signal là màu sở hữu chính cho trạng thái active/success. Cobalt là màu hành động và liên kết. Violet chỉ nên dùng làm accent phụ, không thay thế tín hiệu thành công.

## 5. Typography

- **Manrope**: headline, navigation, body copy và interface labels.
- **JetBrains Mono**: endpoint, route, token, metadata, status, code và số liệu.

Headline có tracking âm, câu ngắn và nhấn bằng một từ hoặc cụm từ accent. Code không dùng cho đoạn văn dài. Body copy giữ line-height rộng, ưu tiên khả năng quét nhanh.

## 6. Voice and messaging

OPECLAX.AI nói như một đồng đội kỹ thuật có trách nhiệm: cụ thể, bình tĩnh, không phóng đại.

Nên dùng:

- “Read the contract. Ship with signals.”
- “One surface for docs, identity and API keys.”
- “Make the boundary visible.”

Tránh dùng:

- “The world’s most powerful platform.”
- “Enterprise-grade everything.”
- Các claim về billing, gateway, OAuth/OIDC hoặc production readiness khi chưa có trong sản phẩm thật.

CTA nên là động từ rõ ràng: **Read the docs**, **Open the repository**, **Explore the platform**, **View the brand system**.

## 7. UI expression

OPECLAX.AI dùng editorial developer infrastructure:

- Nền ink/dark, grid mảnh, border vuông và panel console.
- Nội dung chia thành các surface có nhãn route, status hoặc scope.
- Layout ưu tiên dòng chảy: contract → identity → key → signal.
- Motion chỉ dùng để làm rõ trạng thái: reveal nhẹ, pulse của live status, drift rất nhỏ của console. Luôn tắt hoặc giảm motion khi `prefers-reduced-motion`.

## 8. Product truth

Brand và landing page phải phản ánh những capability hiện có trong repository: documentation catalogue/OpenAPI 3.1, developer registration/login với signed HTTP-only sessions, API key creation/listing/revocation và one-time raw-key display, scope-protected routes, rate limiting, usage metrics, audit events, admin docs editor/category APIs và browser-only safe terminal simulator.

Nếu một capability chưa có trong source, mô tả nó như hướng phát triển chứ không phải chức năng đã shipping.
