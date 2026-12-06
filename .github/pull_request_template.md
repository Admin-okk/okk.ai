## Mô tả thay đổi
- **Loại thay đổi:** [ ] Tính năng mới (`feat`) | [ ] Sửa lỗi (`fix`) | [ ] Tài liệu/OpenAPI (`docs`) | [ ] AI/ReplitLM (`ai`)
- **Tóm tắt:** 

## Checklist bắt buộc (OPECLAX.AI Preview-First Policy)
- [ ] **Local Build:** Đã chạy `npm run db:validate`, `npm run lint` và `npm run cf:build` không báo lỗi.
- [ ] **Database (Cloudflare D1):** 
  - [ ] Không thay đổi schema, HOẶC
  - [ ] Đã tạo file SQL trong `migrations/` và test qua `npm run db:migrate:preview` (không dùng `prisma migrate deploy`).
- [ ] **API Contract:** Nếu có thêm/sửa route trong `app/api/`, đã cập nhật file `openapi/okk.v1.yaml`.
- [ ] **Bảo mật & Secrets:**
  - [ ] Không commit `.env`, `.dev.vars`, `AUTH_SECRET` hoặc `API_KEY_PEPPER`.
  - [ ] API key mới (nếu có) chỉ hiển thị raw key 1 lần và lưu dưới dạng hash HMAC-SHA256.
  - [ ] Các endpoint thay đổi dữ liệu đã kiểm tra `Same-Origin` và phân quyền (`scope` / `Admin session`).
- [ ] **Xác minh trên Cloudflare Preview:** Đã test thực tế `/api/health` và luồng liên quan trên URL Preview.
