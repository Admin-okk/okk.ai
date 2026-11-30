# OPECLAX.AI brand system, guidelines và landing page

## Sản phẩm đã xác nhận từ repository

OPECLAX.AI là open-source developer portal và API platform. Các năng lực đang có trong mã nguồn gồm catalogue tài liệu Markdown/OpenAPI, đăng ký và đăng nhập developer bằng signed HTTP-only session, tạo/liệt kê/thu hồi API key với raw key chỉ hiện một lần, scope-protected API routes, rate limiting, usage metrics, audit events, admin documentation editor, health endpoint và browser-only terminal simulator cho các lệnh định sẵn. ReplitLM là một thử nghiệm riêng, chưa được mô tả như dịch vụ production.

## Implementation approach

1. Đồng bộ source hiện có vào Webdev workspace và giữ toàn bộ route sản phẩm.
2. Tạo hệ logo vector chính xác trong `public/brand/`: mark lưu trữ mở + tia sáng, wordmark, lockup ngang/dọc, biến thể đơn sắc, favicon/app icon và social banner. Dùng SVG để giữ sắc nét ở mọi kích thước.
3. Tạo trang `/brand` như một brand guidelines site: logo anatomy, clear space, palette, typography, UI tokens, voice, do/don't và ứng dụng trên developer portal.
4. Thiết kế lại `/` thành landing page product-first: hero có code/API console visual, capability proof, workflow từ docs → identity → keys → usage, security boundary, open-source invitation và CTA vào docs/dashboard/GitHub.
5. Cập nhật metadata, navigation, route manifest và asset references. Không thay đổi các API route, auth flow, database logic hay các claim chưa được verified.
6. Chạy diagnostics, lint, typecheck, build và HTTP checks trên Preview.

## Design direction

- **Design movement:** editorial developer infrastructure; dark console surfaces kết hợp typography lớn và đường kẻ kỹ thuật.
- **Core principles:** rõ ngữ cảnh, open by default, bảo mật có thể kiểm tra, chuyển động vừa đủ.
- **Color philosophy:** nền ink-black giúp API/code nổi bật; cobalt là năng lượng của platform; violet là lớp API/automation; mint là trạng thái sẵn sàng và hành động.
- **Layout paradigm:** asymmetric split hero và stacked modules; tránh một lưới card đều tăm tắp ở phần mở đầu.
- **Signature elements:** `OPECLAX.AI / SYSTEM` micro-label, đường kẻ 1px, code/API panels với status dot.
- **Interaction:** hover reveal nhẹ, focus ring rõ, reduced-motion friendly, CTA luôn đưa tới route thật.
- **Typography:** Manrope cho display/body và JetBrains Mono cho metadata/code.
- **Brand essence:** hạ tầng developer mở giúp đội ngũ đọc, bảo vệ và vận hành API trong một workflow minh bạch. Tính cách: precise, open, capable.
- **Brand voice:** trực tiếp, kỹ thuật nhưng không lạnh; nói rõ điều đã có và điều chưa có. Ví dụ: “Read the contract before you ship.” và “Keys once. Signals always.”
- **Wordmark & logo:** hình hộp mở tạo cảm giác repository/container, tia 4 cánh ở lõi là intelligence/signal; nhịp ba khối tạo ký ức cho OPECLAX.AI.
- **Signature brand color:** cobalt `#2B5BFF`, dùng làm nhận diện hành động và đường dữ liệu.

## Project structure

- `app/page.tsx`: landing page mới.
- `app/brand/page.tsx`: brand guidelines route.
- `app/globals.css`: tokens, responsive layouts, logo/brand UI và landing styles.
- `components/home-navigation.tsx`: global navigation.
- `public/brand/*.svg`: logo system và preview assets.
- `public/manus-routes.json`: route manifest gồm `/`, `/brand` và các route hiện có.
- `docs/brand-guidelines.md`: guideline dạng Markdown để repo contributor có thể đọc offline.
- `docs/presentation-script.md`: kịch bản thuyết trình chi tiết khớp với slide deck.

## Build workflow

Use the project runtime on port 3000. Enable TypeScript/JavaScript diagnostics before first code edits. Run `npm install`, `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`; verify `/`, `/brand` and `/manus-routes.json` return successful responses. Keep Preview-first policy and do not claim Production readiness.
