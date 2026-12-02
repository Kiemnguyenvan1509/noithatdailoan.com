#!/usr/bin/env bash
# Cài đặt VPS lần đầu cho website Huy Hoa (chạy bằng root, chạy lại nhiều lần vẫn an toàn).
#   curl -fsSL https://raw.githubusercontent.com/.../deploy/setup-server.sh  (hoặc copy file lên)
#   sudo bash setup-server.sh
#
# Việc script làm:
#   - Cài Node.js 22, PM2, Nginx, Certbot, Git (không đụng tới Docker/Supabase đang chạy)
#   - Tạo user hệ thống "huyhoa" chạy web (không dùng root)
#   - Tạo thư mục /www/wwwroot/huyhoa/{repo,releases,shared,uploads,logs,backups}
#   - Tạo SSH deploy key để VPS kéo code từ GitHub (repo private)
#   - Bật PM2 tự khởi động cùng VPS
set -euo pipefail

APP_USER=huyhoa
BASE=/www/wwwroot/huyhoa
NODE_MAJOR=22

if [[ $EUID -ne 0 ]]; then echo "Hãy chạy bằng root: sudo bash $0"; exit 1; fi

echo "==> Cài gói hệ thống"
apt-get update -y
apt-get install -y ca-certificates curl gnupg git nginx certbot rsync

if ! command -v node >/dev/null || [[ "$(node -v | cut -d. -f1 | tr -d v)" -lt $NODE_MAJOR ]]; then
  echo "==> Cài Node.js $NODE_MAJOR"
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | bash -
  apt-get install -y nodejs
fi
node -v

if ! command -v pm2 >/dev/null; then
  echo "==> Cài PM2"
  npm install -g pm2
fi

echo "==> Tạo user $APP_USER và thư mục"
id -u "$APP_USER" >/dev/null 2>&1 || useradd --system --create-home --home-dir "$BASE" --shell /bin/bash "$APP_USER"
mkdir -p "$BASE"/{repo,releases,shared,uploads,logs,backups} /var/www/certbot
chown -R "$APP_USER:$APP_USER" "$BASE"
chmod 755 "$BASE" "$BASE/uploads"   # Nginx (www-data) cần đọc ảnh

echo "==> Deploy key cho GitHub"
sudo -u "$APP_USER" mkdir -p "$BASE/.ssh"
if [[ ! -f "$BASE/.ssh/id_ed25519" ]]; then
  sudo -u "$APP_USER" ssh-keygen -t ed25519 -N "" -C "huyhoa-vps-deploy" -f "$BASE/.ssh/id_ed25519" >/dev/null
fi
sudo -u "$APP_USER" bash -c "ssh-keyscan -t ed25519 github.com >> '$BASE/.ssh/known_hosts' 2>/dev/null; sort -u -o '$BASE/.ssh/known_hosts' '$BASE/.ssh/known_hosts'"

echo "==> PM2 tự khởi động cùng VPS (dưới user $APP_USER)"
env PATH="$PATH:/usr/bin" pm2 startup systemd -u "$APP_USER" --hp "$BASE" >/dev/null

echo "==> Cài script sao lưu hằng ngày (2:30 sáng)"
install -m 750 "$(dirname "$0")/backup.sh" /usr/local/bin/huyhoa-backup 2>/dev/null || echo "   (bỏ qua: chưa có backup.sh cạnh script này – sẽ cài ở bước deploy)"
if [[ -x /usr/local/bin/huyhoa-backup ]]; then
  echo "30 2 * * * root /usr/local/bin/huyhoa-backup >> $BASE/logs/backup.log 2>&1" > /etc/cron.d/huyhoa-backup
fi

cat <<EOF

========================================================================
XONG phần cài đặt. Việc tiếp theo:

1) Thêm DEPLOY KEY dưới đây vào GitHub:
   Repo → Settings → Deploy keys → Add deploy key (KHÔNG tick "Allow write access")

$(cat "$BASE/.ssh/id_ed25519.pub")

2) Tạo file môi trường production:  $BASE/shared/.env
   (mẫu: deploy/env.production.example trong repo)

3) Deploy lần đầu:  sudo -u $APP_USER bash $BASE/repo/deploy/deploy.sh
========================================================================
EOF
