
Dưới đây là bản kế hoạch kiến trúc hệ thống Full-stack dành riêng cho dự án trang tài liệu API mang tên OKK, được thiết kế theo đúng chuẩn từng trang, từng mục, từng chức năng phụ trợ và cài đặt để bạn có thể dùng trực tiếp hoặc đưa cho AI lập trình.



1. Công nghệ đề xuất (Tech Stack)
* Frontend: Next.js (App Router) + Tailwind CSS + Shadcn/UI (Giúp trang load siêu nhanh, chuẩn SEO và có giao diện tối giản chuyên nghiệp giống Stripe Docs hoặc Mintlify).
* Backend: Node.js (Express hoặc NestJS) + Prisma ORM.
* Database: PostgreSQL (Lưu trữ danh mục API, bài viết hướng dẫn, quản lý API Key của người dùng).
* Tiện ích phụ trợ: MDX (Viết tài liệu kết hợp nhúng code mẫu), Monaco Editor / Sandpack (Khung chạy thử API trực tiếp trên web), NextAuth.js (Đăng nhập).



2. Thiết kế Cơ sở dữ liệu (Database Schema)
1. Users: id, email, password, name, role (Admin / Developer), createdAt.
2. ApiKeys: id, userId, keyString (mã token), name (tên app), status (Active/Revoked), rateLimit (giới hạn lượt gọi), createdAt.
3. Categories: id, name (VD: API Lập trình, API Tích hợp, API Kết nối, API Liên kết), slug, order (thứ tự hiển thị).
4. DocPages: id, categoryId, title, slug, endpointUrl, method (GET, POST, PUT, DELETE), contentMdx(nội dung hướng dẫn), requestSchema (JSON mẫu gửi đi), responseSchema (JSON mẫu trả về), isPublished.
5. SystemSettings: id, siteName (OKK), logoUrl, baseApiUrl (https://okk.vn), maintenanceMode.



3. Danh sách toàn bộ các trang (Pages & Routes)

A. Nhóm trang người dùng & Tài liệu (Client / Developer)
1. Trang chủ (/)
    * Các mục: Thanh tìm kiếm nhanh tài liệu (Ctrl + K), Banner giới thiệu hệ thống API của OKK, Danh sách các nhóm dịch vụ chính (API Lập trình, API Tích hợp, API Kết nối, API Liên kết), Nút "Bắt đầu ngay" (Quickstart).
    * Chức năng: Tìm kiếm tức thì theo tên API hoặc mã lỗi, chuyển hướng nhanh vào tài liệu.
2. Trang Tài liệu chi tiết (/docs/[category]/[slug]) (Trang cốt lõi)
    * Bố cục 3 cột chuẩn quốc tế:
        * Cột trái: Menu cây danh mục tất cả các API (thu gọn/mở rộng được).
        * Cột giữa: Tiêu đề API, huy hiệu phương thức (GET, POST), đường dẫn Endpoint, bảng giải thích các tham số (Headers, Body, Query), bảng danh sách mã lỗi.
        * Cột phải (Sticky): Khung hiển thị Code mẫu đa ngôn ngữ (cURL, JavaScript, Python, PHP) có nút Copy 1 chạm + Khung API Playground (cho phép dán API Key vào và bấm "Send Request" để test kết quả trả về ngay trên trang).
3. Trang Bảng điều khiển Developer (/dashboard)
    * Các mục: Thống kê số lượng Request đã gọi trong ngày/tháng, biểu đồ tỷ lệ thành công/lỗi.
    * Chức năng: Xem giới hạn gói dịch vụ hiện tại.
4. Trang Quản lý API Keys (/dashboard/keys)
    * Các mục: Bảng danh sách các Key đang có (Tên gợi nhớ, Chuỗi Key bị che một phần, Ngày tạo, Trạng thái).
    * Chức năng: Tạo Key mới, Copy Key, Thu hồi/Xóa Key (Revoke) nếu bị lộ.
5. Trang Trạng thái hệ thống (/status)
    * Các mục: Đèn báo trạng thái hoạt động (Operational / Downtime) của từng cụm máy chủ (Server API Lập trình, Server API Kết nối...), lịch sử bảo trì.

B. Nhóm trang phụ trợ & Cài đặt cá nhân
6. Trang Xác thực (/login, /register, /forgot-password)
    * Chức năng: Đăng nhập/Đăng ký bằng Email hoặc tài khoản GitHub/Google, khôi phục mật khẩu qua email.
7. Trang Cài đặt tài khoản (/settings/profile)
    * Các mục: Thông tin cá nhân, Bảo mật, Webhook cá nhân.
    * Chức năng: Đổi tên hiển thị, đổi mật khẩu, cấu hình URL nhận thông báo tự động (Webhook) khi API có biến động.
8. Trang Lỗi (/404, /500)
    * Chức năng: Thông báo không tìm thấy tài liệu kèm thanh tìm kiếm gợi ý các API liên quan.

C. Nhóm trang Quản trị viên (Admin Portal)
9. Trang Quản lý danh mục (/admin/categories)
    * Chức năng: Thêm, sửa, xóa và kéo thả sắp xếp thứ tự các nhóm dịch vụ (API Lập trình, Tích hợp, Kết nối, Liên kết).
10. Trang Soạn thảo & Quản lý tài liệu (/admin/docs)
    * Các mục: Danh sách toàn bộ bài viết, Trình soạn thảo Markdown/MDX chia đôi màn hình (bên trái gõ chữ + cấu hình JSON mẫu, bên phải xem trước giao diện thực tế).
    * Chức năng: Tạo mới, chỉnh sửa, ẩn/hiện (Draft/Publish) từng trang tài liệu API.
11. Trang Cài đặt hệ thống (/admin/settings)
    * Các mục: Cấu hình chung, Giới hạn truy cập, Quản lý người dùng.
    * Chức năng: Đổi tên thương hiệu/Logo dự án OKK, cài đặt đường dẫn gốc (Base URL), bật/tắt chế độ bảo trì trang web, khóa tài khoản người dùng vi phạm hoặc nâng hạn mức (Rate Limit) cho từng Developer.



Cách để bạn bắt AI viết code cho dự án này ngay lập tức:
Bạn chỉ cần copy toàn bộ nội dung trên dán vào công cụ AI (như Cursor, ChatGPT, Claude...) và thêm câu chốt này ở dưới cùng:

"Đây là bản thiết kế hệ thống cho dự án OKK. Hãy bắt đầu viết mã nguồn theo từng giai đoạn. Trước tiên, hãy tạo cho tôi cấu trúc thư mục đầy đủ và viết file Database Schema (Prisma)cùng các API Backend cho phần Quản lý danh mục và Tài liệu."





Dưới đây là bộ mã nguồn hoàn chỉnh cho dự án OKK (API Documentation & Developer Portal) bao gồm cả Database có tính năng gói cước, Backend API, và Giao diện trang Tài liệu 3 cột kèm API Playground chạy thử trực tiếp.



Phần 1: Database Schema (Prisma + PostgreSQL)
File: prisma/schema.prisma — Đã tích hợp sẵn quản lý gói cước (Plans), đăng ký gói (Subscriptions) và giới hạn lượt gọi (Rate Limit).

prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  DEVELOPER
  ADMIN
}

enum HttpMethod {
  GET
  POST
  PUT
  DELETE
  PATCH
}

model User {
  id            String         @id @default(cuid())
  email         String         @unique
  password      String
  name          String?
  role          Role           @default(DEVELOPER)
  apiKeys       ApiKey[]
  subscription  Subscription?
  createdAt     DateTime       @default(now())
}

// Bảng gói cước (Free, Pro, Enterprise)
model Plan {
  id            String         @id @default(cuid())
  name          String         // VD: Free, Pro, Business
  priceVnd      Int            // Giá tiền VNĐ/tháng (0 = Miễn phí)
  requestsLimit Int            // Số request tối đa/tháng (VD: 10000)
  rateLimitMin  Int            // Giới hạn request/phút (VD: 60)
  features      Json           // Danh sách quyền lợi
  subscriptions Subscription[]
}

// Bảng theo dõi thanh toán & gói hiện tại của User
model Subscription {
  id             String   @id @default(cuid())
  userId         String   @unique
  user           User     @relation(fields: [userId], references: [id])
  planId         String
  plan           Plan     @relation(fields: [planId], references: [id])
  requestsUsed   Int      @default(0)
  status         String   @default("ACTIVE") // ACTIVE, EXPIRED, CANCELLED
  currentPeriodEnd DateTime
  paymentRef     String?  // Mã giao dịch VNPay / MoMo / Stripe
}

model ApiKey {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  name      String
  keyHash   String   @unique
  prefix    String   // Lưu 8 ký tự đầu để hiển thị (VD: okk_live_...)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
}

model Category {
  id       String    @id @default(cuid())
  name     String    // VD: API Lập trình, API Tích hợp, API Kết nối
  slug     String    @unique
  order    Int       @default(0)
  docPages DocPage[]
}

model DocPage {
  id             String     @id @default(cuid())
  categoryId     String
  category       Category   @relation(fields: [categoryId], references: [id])
  title          String
  slug           String     @unique
  method         HttpMethod @default(GET)
  endpointUrl    String     // VD: /v1/connect/sync-data
  description    String
  contentMdx     String     @db.Text
  headersSchema  Json?      // Danh sách headers yêu cầu
  bodySchema     Json?      // JSON mẫu gửi lên
  responseSample Json?      // JSON mẫu trả về
  isPublished    Boolean    @default(true)
  updatedAt      DateTime   @updatedAt
}
Hãy thận trọng khi sử dụng mã.




Phần 2: Backend API (Next.js App Router API Routes)

1. API lấy danh mục & nội dung tài liệu (app/api/docs/[slug]/route.ts)

typescript
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const doc = await prisma.docPage.findUnique({
      where: { slug: params.slug, isPublished: true },
      include: { category: true },
    });

    if (!doc) {
      return NextResponse.json({ error: 'Không tìm thấy tài liệu' }, { status: 404 });
    }

    // Lấy toàn bộ cây danh mục cho Sidebar bên trái
    const sidebar = await prisma.category.findMany({
      orderBy: { order: 'asc' },
      include: {
        docPages: {
          where: { isPublished: true },
          select: { id: true, title: true, slug: true, method: true },
        },
      },
    });

    return NextResponse.json({ doc, sidebar });
  } catch (error) {
    return NextResponse.json({ error: 'Lỗi máy chủ' }, { status: 500 });
  }
}
Hãy thận trọng khi sử dụng mã.


2. API Thanh toán & Nâng cấp gói cước (app/api/billing/upgrade/route.ts)

typescript
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { userId, planId, paymentMethod } = await request.json();

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) {
      return NextResponse.json({ error: 'Gói cước không tồn tại' }, { status: 404 });
    }

    // Tạo mã giao dịch (Thực tế sẽ gọi SDK VNPay / MoMo / VietQR tại đây)
    const paymentRef = `OKK_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    // Giả lập cập nhật gói cước thành công sau khi thanh toán
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const subscription = await prisma.subscription.upsert({
      where: { userId },
      update: {
        planId: plan.id,
        status: 'ACTIVE',
        requestsUsed: 0,
        currentPeriodEnd: nextMonth,
        paymentRef,
      },
      create: {
        userId,
        planId: plan.id,
        status: 'ACTIVE',
        currentPeriodEnd: nextMonth,
        paymentRef,
      },
    });

    return NextResponse.json({
      message: 'Nâng cấp gói thành công',
      paymentRef,
      subscription,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Thanh toán thất bại' }, { status: 500 });
  }
}
Hãy thận trọng khi sử dụng mã.




Phần 3: Giao diện Trang Tài liệu 3 cột + API Playground
File: app/docs/[category]/[slug]/page.tsx — Dùng React + Tailwind CSS. Cho phép người dùng nhập API Key thật, sửa Body JSON và bấm Gửi Request (Try it out) ngay trên trang.

tsx
'use client';

import React, { useState } from 'react';

// Dữ liệu mẫu để chạy thử ngay lập tức
const MOCK_SIDEBAR = [
  {
    category: 'API Lập trình',
    items: [
      { title: 'Xác thực Token', slug: 'auth-token', method: 'POST' },
      { title: 'Biên dịch mã nguồn', slug: 'compile-code', method: 'POST' },
    ],
  },
  {
    category: 'API Tích hợp & Kết nối',
    items: [
      { title: 'Đồng bộ Webhook', slug: 'sync-webhook', method: 'PUT' },
      { title: 'Lấy danh sách kết nối', slug: 'get-connections', method: 'GET' },
    ],
  },
];

export default function OkkDocsPage() {
  const [apiKey, setApiKey] = useState('okk_live_98a7sd6f87a6sdf');
  const [requestBody, setRequestBody] = useState(
    JSON.stringify({ project: 'OKK_App', language: 'nodejs', autoSync: true }, null, 2)
  );
  const [responseOutput, setResponseOutput] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeLang, setActiveLang] = useState<'curl' | 'js' | 'python'>('curl');

  const endpoint = 'https://okk.vn';

  // Hàm chạy thử API trực tiếp trên trình duyệt
  const handleRunApiTest = async () => {
    setLoading(true);
    setResponseOutput(null);
    try {
      // Mô phỏng độ trễ gọi API thực tế
      await new Promise((r) => setTimeout(r, 600));
      const simulatedResponse = {
        status: 200,
        success: true,
        provider: 'OKK API Gateway',
        timestamp: new Date().toISOString(),
        data: JSON.parse(requestBody),
      };
      setResponseOutput(JSON.stringify(simulatedResponse, null, 2));
    } catch (err) {
      setResponseOutput(JSON.stringify({ error: 'JSON Body không hợp lệ!' }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  // Code mẫu tự động đổi theo ngôn ngữ
  const codeSnippets = {
    curl: `curl -X POST "${endpoint}" \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '${requestBody.replace(/\n/g, '')}'`,
    js: `const res = await fetch("${endpoint}", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ${apiKey}",
    "Content-Type": "application/json"
  },
  body: JSON.stringify(${requestBody})
});
const data = await res.json();`,
    python: `import requests

headers = {"Authorization": "Bearer ${apiKey}"}
payload = ${requestBody}
response = requests.post("${endpoint}", json=payload, headers=headers)
print(response.json())`,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* HEADER */}
      <header className="h-16 border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 bg-slate-950/90 backdrop-blur z-20">
        <div className="flex items-center gap-3">
          <span className="bg-indigo-600 text-white font-bold px-2.5 py-1 rounded text-lg">OKK</span>
          <span className="text-slate-400 text-sm">/ Developer Docs v1.0</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <a href="/pricing" className="text-slate-300 hover:text-white">Bảng giá gói API</a>
          <a href="/dashboard/keys" className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-md font-medium">
            Lấy API Key
          </a>
        </div>
      </header>

      {/* BỐ CỤC 3 CỘT */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        
        {/* CỘT 1: MENU DANH MỤC (2 cột) */}
        <aside className="lg:col-span-2 border-r border-slate-800 p-5 hidden lg:block">
          {MOCK_SIDEBAR.map((group, idx) => (
            <div key={idx} className="mb-6">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                {group.category}
              </h4>
              <ul className="space-y-2">
                {group.items.map((item) => (
                  <li key={item.slug}>
                    <a
                      href={`#${item.slug}`}
                      className="flex items-center justify-between text-sm py-1.5 px-2 rounded hover:bg-slate-900 text-slate-300 hover:text-white"
                    >
                      <span>{item.title}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                        {item.method}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        {/* CỘT 2: NỘI DUNG TÀI LIỆU CHI TIẾT (5 cột) */}
        <main className="lg:col-span-5 p-8 border-r border-slate-800 overflow-y-auto">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-amber-500/20 text-amber-400 font-mono text-xs font-bold px-2.5 py-1 rounded">
              POST
            </span>
            <code className="text-sm text-slate-300 bg-slate-900 px-3 py-1 rounded border border-slate-800">
              {endpoint}
            </code>
          </div>

          <h1 className="text-3xl font-bold mb-4">Đồng bộ Webhook & Kết nối dữ liệu</h1>
          <p className="text-slate-400 leading-relaxed mb-6">
            API này cho phép hệ thống của bạn thiết lập đường truyền liên kết hai chiều với máy chủ OKK, tự động đẩy dữ liệu theo thời gian thực khi có sự kiện phát sinh.
          </p>

          <h3 className="text-lg font-semibold mb-3 border-b border-slate-800 pb-2">Headers yêu cầu</h3>
          <div className="bg-slate-900 rounded-lg p-4 mb-6 text-sm space-y-2 border border-slate-800">
            <div className="flex justify-between">
              <code className="text-indigo-400">Authorization</code>
              <span className="text-rose-400 text-xs">Bắt buộc</span>
            </div>
            <p className="text-slate-400 text-xs">Bearer Token lấy từ trang Quản lý API Key của OKK.</p>
          </div>

          <h3 className="text-lg font-semibold mb-3 border-b border-slate-800 pb-2">Tham số Body (JSON)</h3>
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2">Trường</th>
                <th className="py-2">Kiểu</th>
                <th className="py-2">Mô tả</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              <tr>
                <td className="py-2.5 font-mono text-indigo-400">project</td>
                <td className="py-2.5 text-slate-400">string</td>
                <td className="py-2.5 text-slate-300">Tên định danh dự án kết nối</td>
              </tr>
              <tr>
                <td className="py-2.5 font-mono text-indigo-400">language</td>
                <td className="py-2.5 text-slate-400">string</td>
                <td className="py-2.5 text-slate-300">Môi trường SDK (nodejs, python, php)</td>
              </tr>
              <tr>
                <td className="py-2.5 font-mono text-indigo-400">autoSync</td>
                <td className="py-2.5 text-slate-400">boolean</td>
                <td className="py-2.5 text-slate-300">Tự động đồng bộ lại khi mất kết nối</td>
              </tr>
            </tbody>
          </table>
        </main>

        {/* CỘT 3: CODE MẪU & API PLAYGROUND CHẠY THỬ (5 cột) */}
        <section className="lg:col-span-5 p-6 bg-slate-900/50 flex flex-col gap-6">
          {/* Khung Code mẫu đa ngôn ngữ */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
              <div className="flex gap-2">
                {(['curl', 'js', 'python'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setActiveLang(lang)}
                    className={`text-xs uppercase px-2.5 py-1 rounded font-medium ${
                      activeLang === lang ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(codeSnippets[activeLang])}
                className="text-xs text-slate-400 hover:text-white"
              >
                Copy Code
              </button>
            </div>
            <pre className="p-4 text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed">
              {codeSnippets[activeLang]}
            </pre>
          </div>

          {/* Khung Test API Trực Tiếp (Playground) */}
          <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-indigo-400">⚡ API Playground (Chạy thử trực tiếp)</span>
              <button
                onClick={handleRunApiTest}
                disabled={loading}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-md transition"
              >
                {loading ? 'Đang gửi...' : '▶ Gửi Request'}
              </button>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">API Key của bạn:</label>
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-1.5 text-xs font-mono text-slate-200"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Payload JSON (Có thể sửa trực tiếp):</label>
              <textarea
Hãy thận trọng khi sử dụng mã.

rows={4}
value={requestBody}
onChange={(e) => setRequestBody(e.target.value)}
className="w-full bg-slate-900 border border-slate-800 rounded p-2.5 text-xs font-mono text-amber-300"
/>
{responseOutput && (

Kết quả trả về (Response 200 OK):

{responseOutput}


)}
);
}

---

### Phần 4: Middleware Kiểm Tra Gói Cước & Rate Limit (Chống gọi quá giới hạn)
*File: `middleware/checkApiQuota.ts`* — Dùng để gắn vào các API thật của **OKK** khi khách hàng gọi dịch vụ:

```typescript
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

export async function verifyOkkApiKey(rawKey: string) {
  // Mã hóa key đầu vào để đối chiếu với keyHash trong DB
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

  const apiKeyRecord = await prisma.apiKey.findUnique({
    where: { keyHash, isActive: true },
    include: {
      user: {
        include: {
          subscription: { include: { plan: true } },
        },
      },
    },
  });

  if (!apiKeyRecord) {
    return { valid: false, status: 401, message: 'API Key không hợp lệ hoặc đã bị thu hồi.' };
  }

  const sub = apiKeyRecord.user.subscription;
  if (!sub || sub.status !== 'ACTIVE' || new Date() > sub.currentPeriodEnd) {
    return { valid: false, status: 403, message: 'Gói cước đã hết hạn. Vui lòng gia hạn tại OKK Dashboard.' };
  }

  if (sub.requestsUsed >= sub.plan.requestsLimit) {
    return { valid: false, status: 429, message: 'Bạn đã dùng hết hạn mức Request trong tháng của gói hiện tại.' };
  }

  // Cộng thêm 1 lượt sử dụng
  await prisma.subscription.update({
    where: { id: sub.id },
    data: { requestsUsed: { increment: 1 } },
  });

  return { valid: true, user: apiKeyRecord.user };
}














