
Đồng bộ quy trình cho AI Coding Agent (AGENTS.md / SKILLS.md)

Vì mình chưa đọc được nội dung gốc của 2 file AGENTS.md và SKILLS.md trong repo của bạn, dưới đây là bộ quy tắc chuẩn (System Prompt / Guardrails) rút trích từ kiến trúc opeclax.ai để bạn đối chiếu hoặc cập nhật vào AGENTS.md giúp AI Agent (như Copilot, Cursor, Claude Code) không làm hỏng cấu hình dự án:
• Ranh giới Runtime (Edge & D1): Code phải tương thích với Cloudflare Workers (workerd), không dùng các module thuần Node.js (fs, child_process) trong app/api/. Mọi thao tác DB đi qua lib/db.ts (Prisma D1 adapter) và chỉ migrate bằng wrangler.preview-migrations.jsonc.
• Ranh giới Bảo mật (/terminal & Secrets): Tuyệt đối không biến /terminal thành remote shell thật. Không hardcode secret; mọi logic hash key/session phải gọi qua lib/security.ts.
• Ranh giới AI (services/replitlm): Không nối thẳng Gradio Space vào các route API của Next.js nếu chưa có adapter xác thực chuẩn theo contract POST /v1/completions.
• Quy tắc cập nhật đồng bộ: Bất cứ khi nào AI Agent sửa một API route trong app/api/, bắt buộc phải cập nhật tài liệu tương ứng trong openapi/okk.v1.yaml và chạy npm run cf:build để kiểm tra tính tương thích Edge.
