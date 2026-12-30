#!/usr/bin/env bash
# Deploy website Huy Hoa (chạy bằng user huyhoa):
#   sudo -u huyhoa bash /www/wwwroot/huyhoa/repo/deploy/deploy.sh [nhánh]     (mặc định: main)
#
# Cách làm "không gián đoạn":
#   1. Lấy code mới vào một thư mục release riêng (releases/<thời-gian>)
#   2. Cài thư viện, chạy migration database, build ở đó – web cũ vẫn chạy bình thường
#   3. Chỉ khi build xong mới chuyển link "app" sang release mới và reload PM2
#   4. Kiểm tra web trả 200; nếu lỗi thì tự quay lại release trước
set -euo pipefail

BRANCH="${1:-main}"
BASE=/www/wwwroot/huyhoa
REPO="$BASE/repo"
RELEASES="$BASE/releases"
KEEP=2
PORT=3005

[[ "$(id -un)" == "huyhoa" ]] || { echo "Hãy chạy bằng user huyhoa: sudo -u huyhoa bash $0 $BRANCH"; exit 1; }
[[ -f "$BASE/shared/.env" ]] || { echo "Thiếu $BASE/shared/.env (xem deploy/env.production.example)"; exit 1; }

echo "==> Lấy code nhánh $BRANCH"
git -C "$REPO" fetch --prune origin
git -C "$REPO" checkout -f --detach "origin/$BRANCH"
COMMIT=$(git -C "$REPO" rev-parse --short HEAD)

REL="$RELEASES/$(date +%Y%m%d-%H%M%S)-$COMMIT"
echo "==> Tạo release $REL"
mkdir -p "$REL"
# Dấu "/" đầu: chỉ loại thư mục ở gốc dự án (không loại nhầm src/app/uploads)
rsync -a --delete --exclude /.git --exclude /node_modules --exclude /.next --exclude /uploads "$REPO/" "$REL/"
ln -sfn "$BASE/shared/.env" "$REL/.env"

cd "$REL"

# Bỏ các biến đã có trong shared/.env khỏi môi trường hiện tại, để Next.js (lúc build) và PM2
# (lúc reload --update-env) luôn đọc giá trị MỚI NHẤT từ file .env thay vì giá trị cũ bị kẹt lại.
for k in $(grep -oE '^[A-Za-z_][A-Za-z0-9_]*=' "$BASE/shared/.env" | tr -d '='); do unset "$k"; done

echo "==> Cài thư viện"
npm ci --no-audit --no-fund

echo "==> Cập nhật database (migration)"
npx prisma migrate deploy

echo "==> Build"
npm run build

# Web đang chạy không cần công cụ build (TypeScript, ESLint, Tailwind, Prisma CLI…): bỏ đi
# cho nhẹ (~350MB mỗi release). Bản SWC cho Alpine (musl) cũng thừa vì VPS chạy Ubuntu (glibc).
# Nếu thiếu thứ gì để chạy, bước "Kiểm tra web" bên dưới sẽ phát hiện và tự quay lại bản trước.
echo "==> Bỏ thư viện chỉ dùng lúc build"
npm prune --omit=dev --no-audit --no-fund
rm -rf node_modules/@next/swc-linux-x64-musl
du -sh node_modules

PREV=$(readlink -f "$BASE/app" 2>/dev/null || true)
echo "==> Chuyển sang release mới"
ln -sfn "$REL" "$BASE/app.tmp" && mv -Tf "$BASE/app.tmp" "$BASE/app"

if pm2 describe huyhoa >/dev/null 2>&1; then
  pm2 reload huyhoa --update-env
else
  pm2 start "$REL/deploy/ecosystem.config.cjs"
fi
pm2 save >/dev/null

echo "==> Kiểm tra web"
ok=0
for i in $(seq 1 20); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" || true)
  [[ "$code" == "200" ]] && { ok=1; break; }
  sleep 2
done
if [[ $ok -ne 1 ]]; then
  echo "!! Web không trả về 200 sau khi deploy."
  if [[ -n "$PREV" && -d "$PREV" ]]; then
    echo "!! Quay lại release trước: $PREV"
    ln -sfn "$PREV" "$BASE/app.tmp" && mv -Tf "$BASE/app.tmp" "$BASE/app"
    pm2 reload huyhoa --update-env
  fi
  echo "   Xem log: pm2 logs huyhoa --lines 100"
  exit 1
fi

echo "==> Dọn release cũ (giữ $KEEP bản gần nhất)"
ls -1dt "$RELEASES"/*/ | tail -n +$((KEEP + 1)) | while read -r old; do
  [[ "$(readlink -f "$old")" == "$(readlink -f "$BASE/app")" ]] || rm -rf "$old"
done

# Webhook chạy file trong release đang dùng → khởi động lại để nhận code mới
if pm2 describe huyhoa-webhook >/dev/null 2>&1; then
  pm2 restart huyhoa-webhook >/dev/null && pm2 save >/dev/null
fi

echo "✓ Deploy xong commit $COMMIT"
