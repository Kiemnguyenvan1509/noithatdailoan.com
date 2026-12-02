# Kế hoạch dự án – Website Nội Thất Nhựa Đài Loan Huy Hoa

Tên miền: **noithatnhuadailoan.com**
Giao diện: theo bản thiết kế Google Stitch (màu nâu, vàng, đen), code lại từ đầu.
Mô hình: website giới thiệu sản phẩm. **Không có giỏ hàng.** Khách mua và hỏi giá qua Zalo hoặc gọi điện.

---

## 1. Công nghệ

| Hạng mục | Lựa chọn | Lý do |
|---|---|---|
| Framework | **Next.js 16 (App Router) + TypeScript** | Trang tạo sẵn ở server (SSR/ISR) nên tốt cho SEO, tải nhanh. Web và admin nằm chung một dự án |
| Giao diện | **Tailwind CSS v4** + font Be Vietnam Pro | Code lại sát với thiết kế Stitch, dễ giữ đúng bảng màu |
| Database | **PostgreSQL trên Supabase self-host (VPS)**, schema riêng **`huyhoa`** + **Prisma ORM** | Dùng chung Supabase sẵn có nhưng tách hẳn dữ liệu của khách này sang schema riêng, xem và sửa được trong Supabase Studio |
| Đăng nhập admin | **Auth.js** (email + mật khẩu, mã hoá bcrypt) | Chỉ vài tài khoản quản trị, không cần đăng ký công khai |
| Soạn tin tức | **Tiptap** | Có tiêu đề, in đậm, danh sách, chèn ảnh, link |
| Ảnh upload | Lưu trên ổ VPS (`/uploads`), dùng **sharp** nén và tạo ảnh WebP | Không tốn phí dịch vụ ngoài |
| Gửi email | **Nodemailer** qua SMTP | Gửi thông báo khi có người đăng ký tư vấn |
| Chống spam form | Honeypot + giới hạn số lần gửi theo IP | Không bắt khách giải captcha |
| Triển khai | VPS Ubuntu: **Node 22 + PM2 + Nginx + Let's Encrypt (HTTPS)** | |

### Cách dùng Supabase cho dự án này
- Tạo schema riêng trong Supabase Studio (SQL Editor):
  ```sql
  create schema if not exists huyhoa;
  create role huyhoa_app with login password '<mật-khẩu-mạnh>';
  grant usage, create on schema huyhoa to huyhoa_app;
  alter default privileges in schema huyhoa grant all on tables to huyhoa_app;
  alter default privileges in schema huyhoa grant all on sequences to huyhoa_app;
  ```
- Web kết nối **thẳng vào Postgres** qua Prisma, không đi qua API của Supabase:
  ```
  DATABASE_URL="postgresql://huyhoa_app:<pass>@<host>:5432/postgres?schema=huyhoa"
  ```
  Nếu dùng pooler Supavisor của Supabase, thêm `DIRECT_URL` (port 5432) để chạy migration.
- **Không thêm `huyhoa` vào "Exposed schemas"** của Supabase API. Như vậy bảng của khách không lộ ra ngoài qua REST, và không cần cấu hình RLS.
- Role `huyhoa_app` chỉ có quyền trên schema `huyhoa`, không đụng tới dữ liệu của các dự án khác trên cùng Supabase.
- Bảng tạo bằng `prisma migrate`, không tạo tay trong Studio, để code và database luôn khớp nhau. Studio chỉ dùng để xem và sửa dữ liệu.
- Ảnh upload lưu trên **ổ cứng VPS** (`/www/wwwroot/huyhoa/uploads`), Nginx phục vụ trực tiếp. Database chỉ lưu đường dẫn ảnh.

---

## 2. Cấu trúc trang

### Phần công khai
| Đường dẫn | Trang |
|---|---|
| `/` | Trang chủ (15 phần theo thiết kế) |
| `/san-pham` | Tất cả sản phẩm: bộ lọc, sắp xếp, phân trang |
| `/[danh-muc]` | Danh mục, ví dụ `/tu-quan-ao`, `/tu-bep`, `/tu-nhua-dai-loan` |
| `/[san-pham]` | Chi tiết sản phẩm, ví dụ `/tu-nhua-dai-loan-2-canh` |
| `/khuyen-mai` | Các sản phẩm đang có nhãn Ưu đãi |
| `/gioi-thieu` | Giới thiệu |
| `/tin-tuc` | Danh sách bài viết |
| `/[bai-viet]` | Chi tiết bài viết |
| `/chinh-sach-bao-hanh`, `/van-chuyen`, `/chinh-sach-bao-ve-thong-tin-ca-nhan-cua-nguoi-tieu-dung` | Các trang chính sách |
| `/lien-he` | Liên hệ |

> Giữ **đúng đường dẫn của web cũ** (một cấp, không có tiền tố). Nhờ vậy Google không mất thứ hạng các trang đã có. Hệ thống tự tìm xem đường dẫn đó là danh mục, sản phẩm, bài viết hay trang tĩnh.

### Trang quản trị `/admin`
- **Đăng nhập** bằng email và mật khẩu
- **Tổng quan:** số sản phẩm, số bài viết, các lượt đăng ký tư vấn mới
- **Danh mục:** thêm, sửa, xoá, sắp xếp thứ tự, danh mục cha và con, ảnh đại diện
- **Sản phẩm:** tên, slug, danh mục, nhiều ảnh (kéo thả để sắp xếp), kích thước (ngang, cao, sâu), màu sắc, nhãn Ưu đãi, nhãn Mới, mô tả, ẩn hoặc hiện
- **Tin tức:** tiêu đề, slug, ảnh đại diện, tóm tắt, nội dung (Tiptap), ngày đăng, tiêu đề và mô tả SEO
- **Trang tĩnh:** Giới thiệu, 3 trang chính sách
- **Cài đặt chung:**
  - Hotline, Zalo, email, địa chỉ, giờ làm việc
  - Link Facebook, link Google Maps, ảnh mã QR Zalo
  - Banner slider trang chủ, các số liệu (10+ năm…)
  - Đánh giá của khách hàng
  - Công trình thực tế
- **Đăng ký tư vấn:** danh sách khách đã gửi, đánh dấu đã gọi hoặc chưa gọi, xuất file Excel (CSV)

---

## 3. Mô hình dữ liệu

```
Category    id, name, slug, parentId, image, order, isActive
Product     id, name, slug, categoryId, width, height, depth, colors[], description,
            isPromo, isNew, isActive, order, seoTitle, seoDesc, createdAt
ProductImage id, productId, url, order
Post        id, title, slug, thumbnail, excerpt, content(HTML), publishedAt, seoTitle, seoDesc
Page        id, slug, title, content(HTML)            // giới thiệu, chính sách
Setting     key, value(JSON)                          // hotline, địa chỉ, banner, số liệu…
Testimonial id, name, area, content, rating, avatar, order
Project     id, title, location, image, order         // công trình thực tế
Lead        id, name, phone, interest, note, status, createdAt  // đăng ký tư vấn
User        id, email, passwordHash, name
```

---

## 4. Các giai đoạn

### Giai đoạn 0 – Khởi tạo (½ ngày)
- Tạo dự án Next.js, Tailwind, Prisma, ESLint, Prettier, git
- Khai báo màu, font, khoảng cách theo thiết kế (design tokens)
- Tạo schema `huyhoa` và role `huyhoa_app` trên Supabase (SQL ở mục 1)
- Database lúc dev: dùng schema thứ hai **`huyhoa_dev`** trên cùng Supabase, kết nối qua SSH tunnel (`ssh -L 5432:localhost:5432 user@vps`). Dữ liệu thử nghiệm không lẫn vào dữ liệu thật

### Giai đoạn 1 – Bộ khung giao diện (1–2 ngày)
- Các thành phần dùng chung:
  - Thanh trên cùng, header dính kèm mega menu, menu mobile, footer
  - Nút liên hệ nổi, thanh dưới cùng trên mobile
- Bộ thành phần cơ bản:
  - Nút bấm, thẻ sản phẩm, tiêu đề mục, đường dẫn breadcrumb, phân trang
  - Thẻ bài viết, form tư vấn

### Giai đoạn 2 – Database và dữ liệu mẫu (1 ngày)
- Viết schema Prisma, chạy migration
- Script nhập dữ liệu ban đầu từ web cũ:
  - 16 sản phẩm, toàn bộ danh mục, 4 bài viết, 3 trang chính sách
  - Ảnh tải từ web cũ (cần khách đồng ý)

### Giai đoạn 3 – Các trang công khai (3–4 ngày)
- Trang chủ, Sản phẩm (bộ lọc chạy được), Danh mục, Chi tiết sản phẩm
- Khuyến mãi, Giới thiệu, Tin tức, Chi tiết bài viết, Chính sách, Liên hệ
- Form tư vấn: lưu vào database, gửi email, chống spam
- Mọi nút "Liên hệ Zalo" tự gắn sẵn tên sản phẩm. Trên điện thoại, nút mở thẳng app Zalo

### Giai đoạn 4 – Trang admin (3–4 ngày)
- Đăng nhập, phân quyền
- Các phần quản lý sản phẩm, danh mục, tin tức, trang tĩnh, cài đặt, đánh giá, công trình, đăng ký tư vấn
- Upload ảnh: tự nén và chuyển sang WebP, kéo thả để sắp xếp
- Sau mỗi lần lưu, trang công khai tự cập nhật (revalidate)

### Giai đoạn 5 – SEO và tốc độ (1 ngày)
- Thẻ meta, Open Graph cho từng trang, `sitemap.xml`, `robots.txt`
- Dữ liệu có cấu trúc Schema.org: LocalBusiness (cửa hàng tại Bà Rịa), Product, Article, BreadcrumbList
- Chuyển hướng 301 cho các đường dẫn cũ nếu bị đổi
- Mục tiêu Lighthouse ≥ 90 trên mobile: ảnh lazy-load, font tối ưu

### Giai đoạn 6 – Triển khai lên VPS (1 ngày)
- Cài Node 22, PM2, Nginx, SSL miễn phí (Supabase đã có sẵn trên VPS)
- Script deploy: git pull, `prisma migrate deploy`, build, restart
- Sao lưu tự động mỗi ngày: `pg_dump --schema=huyhoa` và nén thư mục `uploads`, giữ 14 bản gần nhất
- Trỏ tên miền noithatnhuadailoan.com về VPS

### Giai đoạn 7 – Kiểm thử và bàn giao (1 ngày)
- Kiểm tra trên điện thoại (Android, iPhone) và máy tính
- Viết hướng dẫn sử dụng admin cho khách (có ảnh chụp)
- Bàn giao tài khoản admin

**Tổng thời gian ước tính: khoảng 12–15 ngày làm việc.**

---

## 5. Cần chuẩn bị từ khách

| Hạng mục | Cần khi nào |
|---|---|
| Ảnh sản phẩm thật (nhiều góc), ảnh showroom, logo bản gốc | Giai đoạn 2–3 |
| Có được lấy lại ảnh và bài viết từ web cũ không | Giai đoạn 2 |
| Số khách hàng thật, 3–5 nhận xét thật của khách | Giai đoạn 3 (hoặc tự nhập trong admin sau) |
| Mã QR Zalo, link Fanpage Facebook, link Google Maps | Giai đoạn 3 |
| Email nhận thông báo tư vấn và tài khoản SMTP (Gmail App Password hoặc email theo tên miền) | Giai đoạn 3 |
| Thông tin VPS (IP, tài khoản SSH) và quyền sửa DNS của tên miền | Giai đoạn 6 |
| Thông tin kết nối Postgres của Supabase (host, port 5432 hay pooler) – **chỉ đưa vào file `.env`, không gửi qua chat** | Giai đoạn 0 |
| Thống nhất thông tin liên hệ: trang bảo mật cũ ghi số 0818 794 924 và email khác | Trước khi lên web |

---

## 6. Cấu trúc thư mục dự kiến

```
noithatdailoan.com/
├─ prisma/            schema.prisma, seed.ts
├─ public/            logo, icon, ảnh tĩnh
├─ uploads/           ảnh upload lúc dev (production: /www/wwwroot/huyhoa/uploads, không đưa vào git)
├─ src/
│  ├─ app/
│  │  ├─ (site)/      các trang công khai + [slug]/page.tsx
│  │  ├─ admin/       các trang quản trị
│  │  └─ api/         upload, lead, auth
│  ├─ components/     site/, admin/, ui/
│  ├─ lib/            db.ts, auth.ts, mail.ts, seo.ts, utils.ts
│  └─ styles/
├─ .env.example
└─ PLAN.md
```
