#!/usr/bin/env bash
# Sao lưu hằng ngày (chạy bằng root qua cron – xem /etc/cron.d/huyhoa-backup):
#   - Database: pg_dump riêng schema "huyhoa" từ container Postgres của Supabase
#   - Ảnh upload: nén thư mục /www/wwwroot/huyhoa/uploads
#   - Giữ 14 bản gần nhất
# Khôi phục database:
#   docker exec -i <container-db> pg_restore -U postgres -d postgres --clean --if-exists -n huyhoa < db-XXXX.dump
set -euo pipefail

BASE=/www/wwwroot/huyhoa
OUT=/www/backup/huyhoa
KEEP_DAYS=14
SCHEMA=huyhoa
DB_CONTAINER="${DB_CONTAINER:-sbshared-db}"   # tên container Postgres của Supabase trên VPS
STAMP=$(date +%Y%m%d-%H%M)

mkdir -p "$OUT"
echo "[$(date '+%F %T')] Bắt đầu sao lưu"

docker exec "$DB_CONTAINER" pg_dump -U postgres -d postgres -n "$SCHEMA" -Fc > "$OUT/db-$STAMP.dump.tmp"
mv "$OUT/db-$STAMP.dump.tmp" "$OUT/db-$STAMP.dump"

tar -czf "$OUT/uploads-$STAMP.tar.gz.tmp" -C "$BASE" uploads
mv "$OUT/uploads-$STAMP.tar.gz.tmp" "$OUT/uploads-$STAMP.tar.gz"

find "$OUT" -name 'db-*.dump' -mtime +$KEEP_DAYS -delete
find "$OUT" -name 'uploads-*.tar.gz' -mtime +$KEEP_DAYS -delete
chmod 600 "$OUT"/*

echo "[$(date '+%F %T')] Xong: $(du -sh "$OUT/db-$STAMP.dump" | cut -f1) database, $(du -sh "$OUT/uploads-$STAMP.tar.gz" | cut -f1) ảnh"
