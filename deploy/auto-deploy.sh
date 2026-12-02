#!/usr/bin/env bash
# Được webhook.mjs gọi sau mỗi lần push lên main (chạy bằng user huyhoa). Có thể chạy tay:
#   sudo -u huyhoa bash /www/wwwroot/huyhoa/app/deploy/auto-deploy.sh
#
# - Khoá: chỉ một lần deploy chạy tại một thời điểm; push dồn dập thì các lần sau chờ.
# - Sau khi chờ, nếu commit mới nhất của main đã được deploy rồi thì bỏ qua
#   (5 lần push liên tiếp chỉ build 1–2 lần chứ không phải 5).
set -euo pipefail

BRANCH="${1:-main}"
BASE=/www/wwwroot/huyhoa
REPO="$BASE/repo"

echo
echo "===== $(date '+%F %T') webhook: push $BRANCH ${2:0:7}"

exec 9>"$BASE/.deploy.lock"
if ! flock -w 1800 9; then
  echo "!! Chờ quá 30 phút vì một lần deploy khác chưa xong – bỏ qua"
  exit 1
fi

git -C "$REPO" fetch -q --prune origin
TARGET=$(git -C "$REPO" rev-parse --short "origin/$BRANCH")
# Tên release có dạng <thời-gian>-<commit ngắn>
CURRENT=$(basename "$(readlink -f "$BASE/app")")
CURRENT=${CURRENT##*-}

if [[ "$CURRENT" == "$TARGET" ]]; then
  echo "Commit $TARGET đã đang chạy – không cần deploy"
  exit 0
fi

# Lấy code trước rồi mới chạy deploy.sh, để bash không đọc script đang bị git ghi đè
git -C "$REPO" checkout -q -f --detach "origin/$BRANCH"
bash "$REPO/deploy/deploy.sh" "$BRANCH"
