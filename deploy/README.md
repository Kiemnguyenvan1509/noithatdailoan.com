# Triển khai website lên VPS

> ## ⚠️ VPS hiện tại dùng aaPanel (đang chạy 5 site khác)
> Đã triển khai thực tế ngày 02/12/2026 theo cách **dùng chung Nginx của aaPanel** – KHÔNG chạy `setup-server.sh` (script đó cài Nginx/Certbot riêng, sẽ tranh cổng 80/443 với aaPanel).
> - Node 22, PM2, Git: dùng bản có sẵn trên VPS. User `huyhoa`, thư mục, deploy key: đã tạo tay.
> - Nginx: file riêng `/www/server/panel/vhost/nginx/huyhoa.sslip.conf` (tạo từ `nginx/huyhoa-staging-ip.conf`, `server_name huyhoa.157.10.200.113.sslip.io`).
>   Kiểm tra/reload: `/www/server/nginx/sbin/nginx -t -c /www/server/nginx/conf/nginx.conf && /www/server/nginx/sbin/nginx -s reload -c /www/server/nginx/conf/nginx.conf`
> - IP `157.10.200.113` thuộc site miratylia.com (tự chuyển hướng) → bản chạy thử dùng tên tạm **http://huyhoa.157.10.200.113.sslip.io**.
> - Database: `DATABASE_URL` qua pooler **6643** (transaction), `DIRECT_URL` qua **5442** (session, cho migration), tenant `sbshared`.
> - Sao lưu: `/usr/local/bin/huyhoa-backup` → `/www/backup/huyhoa` (giữ 14 ngày). Lịch chạy: **aaPanel → Cron → "Sao lưu Huy Hoa (database + ảnh)"**, 2:30 mỗi ngày (xem log, chạy tay ngay tại đó). Từ 30/12/2026 không còn dùng `/etc/cron.d/huyhoa-backup`.
> - **Nginx cache:** aaPanel bật `proxy_cache cache_one` chung cho mọi site (`/www/server/nginx/conf/proxy.conf`). Site huyhoa phải có `proxy_cache off;` trong khối `server` (đã thêm vào vhost sslip ngày 25/12/2026 và vào các file mẫu trong `nginx/`), nếu không sau mỗi lần deploy Nginx vẫn trả HTML cũ trỏ tới CSS/JS đã bị xoá.
> - **Khi có tên miền:** thêm site trong aaPanel (Website → Add site → kiểu Proxy tới `http://127.0.0.1:3005`) hoặc sửa `server_name` trong file trên, xin SSL bằng nút SSL của aaPanel, rồi đổi `NEXT_PUBLIC_SITE_URL`/`SITE_NOINDEX` trong `shared/.env` và chạy lại `deploy.sh`.
> - **Deploy các lần sau:** tự động – **push lên `main` là web tự cập nhật** (webhook, xem dưới). Chạy tay khi cần: `sudo -u huyhoa bash /www/wwwroot/huyhoa/app/deploy/auto-deploy.sh`
> - **Webhook tự deploy:** GitHub → `http://<tên-site>/__deploy` → Nginx → `deploy/webhook.mjs` (PM2 app `huyhoa-webhook`, 127.0.0.1:3006) → `deploy/auto-deploy.sh` → `deploy.sh`.
>   Kiểm tra chữ ký bằng `WEBHOOK_SECRET` trong `shared/.env`, chỉ deploy khi push lên `main`, có khoá chống chạy chồng. Log: `/www/wwwroot/huyhoa/logs/deploy.log`.
>   Khi đổi sang tên miền: thêm `location = /__deploy` (có sẵn trong `nginx/huyhoa.conf`) vào site mới và sửa Payload URL ở GitHub → Settings → Webhooks.

Website chạy trên cùng VPS với Supabase self-host:

```
Internet ──HTTPS──▶ Nginx (80/443)
                      ├─ /uploads/*  → đọc thẳng /www/wwwroot/huyhoa/uploads
                      └─ còn lại     → Next.js (PM2, 127.0.0.1:3005)
                                         └─ Postgres Supabase qua pooler 127.0.0.1:5442 (schema huyhoa)
```

Thư mục trên VPS:

| Đường dẫn | Nội dung |
|---|---|
| `/www/wwwroot/huyhoa/repo` | bản clone Git (chỉ để lấy code) |
| `/www/wwwroot/huyhoa/releases/<thời-gian>-<commit>` | mỗi lần deploy là một bản build riêng (giữ 2 bản) |
| `/www/wwwroot/huyhoa/app` | link tới release đang chạy |
| `/www/wwwroot/huyhoa/shared/.env` | biến môi trường production |
| `/www/wwwroot/huyhoa/uploads` | ảnh upload (không nằm trong release, không mất khi deploy) |
| `/www/backup/huyhoa` | sao lưu hằng ngày (14 ngày) |
| `/www/wwwroot/huyhoa/logs` | log web và log sao lưu |

---

## Lần đầu (làm theo đúng thứ tự)

Có 2 giai đoạn:
- **Chạy thử bằng IP** (chưa có tên miền): làm bước **1 → 5**, rồi bước **6S**. Web chạy ở `http://157.10.200.113`, Google không lập chỉ mục.
- **Khi đã có tên miền**: làm mục **"Gắn tên miền"** (bước 6 → 10).

> ⚠️ Bước 5 tải ảnh/nội dung từ web cũ `noithatnhuadailoan.com` – **làm sớm khi web cũ còn chạy**.

### 1. Chép thư mục `deploy/` lên VPS và cài đặt
Trên máy tính (PowerShell, trong thư mục dự án):
```powershell
scp -r deploy root@157.10.200.113:/root/huyhoa-deploy
```
Trên VPS:
```bash
sudo bash /root/huyhoa-deploy/setup-server.sh
```
Cuối cùng script in ra một **deploy key** (dòng `ssh-ed25519 ...`).

### 2. Thêm deploy key vào GitHub
GitHub → repo `noithatdailoan.com` → **Settings → Deploy keys → Add deploy key** → dán key, **không** tick "Allow write access".

### 3. Clone code
```bash
sudo -u huyhoa git clone git@github.com:Kiemnguyenvan1509/noithatdailoan.com.git /www/wwwroot/huyhoa/repo
```

### 4. Tạo file môi trường production
```bash
sudo -u huyhoa cp /www/wwwroot/huyhoa/repo/deploy/env.production.example /www/wwwroot/huyhoa/shared/.env
sudo -u huyhoa nano /www/wwwroot/huyhoa/shared/.env
sudo chmod 600 /www/wwwroot/huyhoa/shared/.env
```
Điền:
- `TENANT_ID`: xem `POOLER_TENANT_ID` trong file `.env` của Supabase (thư mục docker của Supabase).
- `MAT_KHAU`: mật khẩu role `huyhoa_app` (đã tạo lúc làm database).
- `AUTH_SECRET`: chạy lệnh trong file mẫu để tạo chuỗi **mới**.
- SMTP: tài khoản Gmail + App Password để nhận email đăng ký tư vấn.

### 5. Deploy + nạp dữ liệu (khi web cũ còn chạy)
> Code đang ở nhánh nào thì deploy nhánh đó. Nên **merge `feat/admin` vào `main`** rồi deploy `main`.

```bash
# 5a. Deploy lần 1: tạo bảng trong schema huyhoa (database còn trống)
sudo -u huyhoa bash /www/wwwroot/huyhoa/repo/deploy/deploy.sh main

# 5b. Nạp dữ liệu
cd /www/wwwroot/huyhoa/app
sudo -u huyhoa npm run db:seed                       # danh mục, sản phẩm, bài viết, trang, cài đặt
sudo -u huyhoa npx tsx scripts/import-images.ts      # tải ~240 ảnh từ web cũ → /www/wwwroot/huyhoa/uploads
sudo -u huyhoa npx tsx scripts/create-admin.ts email-cua-khach@gmail.com   # hỏi mật khẩu, gõ không hiện

# 5c. Deploy lần 2 (BẮT BUỘC): build lại để các trang dựng sẵn có dữ liệu
sudo -u huyhoa bash /www/wwwroot/huyhoa/repo/deploy/deploy.sh main
```

Kiểm tra nhanh trên VPS:
```bash
curl -I http://127.0.0.1:3005/
```

### 6S. Chạy thử bằng IP (chưa có tên miền)
Trong `/www/wwwroot/huyhoa/shared/.env` phải có `NEXT_PUBLIC_SITE_URL="http://157.10.200.113"` và `SITE_NOINDEX="true"` (đã có sẵn trong file mẫu).

```bash
# Tắt trang mặc định của Nginx (nếu nó không phục vụ site nào khác của bạn)
ls /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

sudo cp /www/wwwroot/huyhoa/app/deploy/nginx/huyhoa-staging-ip.conf /etc/nginx/sites-available/huyhoa.conf
sudo ln -sf /etc/nginx/sites-available/huyhoa.conf /etc/nginx/sites-enabled/huyhoa.conf
sudo nginx -t && sudo systemctl reload nginx
```
Mở `http://157.10.200.113` trên điện thoại/máy tính. Admin: `http://157.10.200.113/admin`.

> 🔓 HTTP không mã hoá: chỉ dùng mật khẩu admin tạm, **đổi mật khẩu sau khi có HTTPS**.
> Nếu cổng 80 đang bị chương trình khác giữ, xem mục "Sự cố".

Sao lưu (bước 9) nên bật ngay từ giai đoạn chạy thử, vì khách đã bắt đầu nhập dữ liệu.

---

## Gắn tên miền (khi đã mua)

Trong `/www/wwwroot/huyhoa/shared/.env` đổi:
```
NEXT_PUBLIC_SITE_URL="https://ten-mien-cua-ban.com"
SITE_NOINDEX="false"
```
Tên miền chính thức: `noithatnhuahuyhoa.com` (đăng ký tại P.A Việt Nam ngày 30/12/2026). Web cũ vẫn là `noithatnhuadailoan.com`.

### 6. Nginx (HTTP tạm) + chứng chỉ HTTPS
```bash
sudo cp /www/wwwroot/huyhoa/app/deploy/nginx/huyhoa-http-only.conf /etc/nginx/sites-available/huyhoa.conf
sudo ln -sf /etc/nginx/sites-available/huyhoa.conf /etc/nginx/sites-enabled/huyhoa.conf
sudo nginx -t && sudo systemctl reload nginx
```
*(Nếu cổng 80/443 đang do chương trình khác giữ – ví dụ Kong của Supabase – xem mục "Sự cố" bên dưới.)*

### 7. Đổi DNS tên miền
Tại nơi quản lý tên miền `noithatnhuahuyhoa.com`:
| Loại | Tên | Giá trị |
|---|---|---|
| A | `@` | `157.10.200.113` |
| A | `www` | `157.10.200.113` |

Xoá các bản ghi A/AAAA/CNAME cũ trỏ về hosting cũ. Đợi DNS cập nhật (thường 5–30 phút):
```bash
dig +short noithatnhuahuyhoa.com
```

### 8. Cấp HTTPS, bật cấu hình đầy đủ, deploy lại
```bash
sudo certbot certonly --webroot -w /var/www/certbot -d noithatnhuahuyhoa.com -d www.noithatnhuahuyhoa.com --agree-tos -m EMAIL_CUA_BAN --no-eff-email
sudo cp /www/wwwroot/huyhoa/app/deploy/nginx/huyhoa.conf /etc/nginx/sites-available/huyhoa.conf
sudo nginx -t && sudo systemctl reload nginx
# Build lại để sitemap, canonical, ảnh chia sẻ dùng địa chỉ https mới
sudo -u huyhoa bash /www/wwwroot/huyhoa/repo/deploy/deploy.sh main
```
Sau đó đổi mật khẩu admin (Tài khoản → Đổi mật khẩu).

Certbot tự gia hạn (systemd timer `certbot.timer`). Thêm lệnh reload Nginx sau khi gia hạn:
```bash
echo -e '#!/bin/sh\nsystemctl reload nginx' | sudo tee /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh && sudo chmod +x /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
```

### 9. Sao lưu hằng ngày
Script đã được cài ở bước 1 (`/usr/local/bin/huyhoa-backup`, chạy 2:30 sáng). Chạy thử một lần:
```bash
sudo /usr/local/bin/huyhoa-backup && ls -lh /www/backup/huyhoa
```
> Nên tải bản sao lưu về máy khác định kỳ (ví dụ mỗi tuần) – sao lưu nằm cùng VPS sẽ mất nếu VPS hỏng.

### 10. Sau khi web chạy
- Mở https://noithatnhuahuyhoa.com/admin – đăng nhập bằng tài khoản ở bước 5, vào **Cài đặt chung** kiểm tra hotline/Zalo/Facebook/Google Maps.
- Google Search Console: thêm tên miền, gửi `https://noithatnhuahuyhoa.com/sitemap.xml`.
- Google Business Profile: cập nhật link website.

---

## Deploy các lần sau
Sau khi push code lên GitHub:
```bash
sudo -u huyhoa bash /www/wwwroot/huyhoa/repo/deploy/deploy.sh main
```
Web cũ vẫn chạy trong lúc build; chỉ chuyển sang bản mới khi build xong. Nếu bản mới không chạy được, script tự quay lại bản trước.

## Lệnh hay dùng
```bash
sudo -u huyhoa pm2 status            # tình trạng
sudo -u huyhoa pm2 logs huyhoa       # xem log
sudo -u huyhoa pm2 reload huyhoa     # khởi động lại không gián đoạn
sudo tail -f /www/wwwroot/huyhoa/logs/backup.log
```

## Khôi phục từ bản sao lưu
```bash
# Database (ghi đè schema huyhoa)
docker exec -i sbshared-db pg_restore -U postgres -d postgres --clean --if-exists -n huyhoa < /www/backup/huyhoa/db-YYYYMMDD-HHMM.dump
# Ảnh
sudo tar -xzf /www/backup/huyhoa/uploads-YYYYMMDD-HHMM.tar.gz -C /www/wwwroot/huyhoa
sudo -u huyhoa pm2 reload huyhoa
```

## Sự cố
- **Cổng 80/443 đang bị chiếm** (`sudo ss -ltnp | grep -E ':80 |:443 '`): nếu là Nginx sẵn có thì chỉ cần thêm file site như bước 6. Nếu là Kong/Caddy/Traefik của Supabase, cần cho chương trình đó chuyển tiếp tên miền này về `127.0.0.1:3005` thay vì dùng Nginx.
- **Không kết nối được database** (`prisma migrate deploy` lỗi): kiểm tra pooler `docker ps | grep pooler`, tenant id và mật khẩu trong `shared/.env`. Thử: `psql "postgresql://huyhoa_app.TENANT_ID:MAT_KHAU@127.0.0.1:5442/postgres" -c "select 1"`.
- **Upload ảnh lỗi 413**: kiểm tra `client_max_body_size 60m` trong Nginx.
