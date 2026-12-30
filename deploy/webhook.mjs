// Nhận webhook "push" từ GitHub và tự deploy nhánh main.
//   Nginx: location = /__deploy  →  http://127.0.0.1:3006
//   Bí mật: WEBHOOK_SECRET trong /www/wwwroot/huyhoa/shared/.env (giống ô "Secret" trên GitHub)
// Chỉ dùng thư viện có sẵn của Node, chạy bằng PM2 (app "huyhoa-webhook") dưới user huyhoa.
import { createHmac, timingSafeEqual } from "node:crypto";
import { spawn } from "node:child_process";
import { openSync, readFileSync } from "node:fs";
import http from "node:http";
import { parseEnv } from "node:util";

const BASE = "/www/wwwroot/huyhoa";
const PORT = 3006;
const BRANCH = "main";
const MAX_BODY = 1024 * 1024;

// Chỉ lấy WEBHOOK_SECRET – KHÔNG nạp cả .env vào process.env: tiến trình deploy được tạo từ đây
// sẽ thừa hưởng biến môi trường, và Next.js ưu tiên biến môi trường hơn file .env, nên giá trị cũ
// (vd. SITE_NOINDEX, NEXT_PUBLIC_SITE_URL) sẽ kẹt lại sau khi đã sửa .env.
const SECRET = parseEnv(readFileSync(`${BASE}/shared/.env`, "utf8")).WEBHOOK_SECRET ?? "";
if (SECRET.length < 20) {
  console.error("Thiếu WEBHOOK_SECRET (ít nhất 20 ký tự) trong shared/.env");
  process.exit(1);
}

function validSignature(body, header) {
  if (typeof header !== "string" || !header.startsWith("sha256=")) return false;
  const expected = Buffer.from("sha256=" + createHmac("sha256", SECRET).update(body).digest("hex"));
  const got = Buffer.from(header);
  return got.length === expected.length && timingSafeEqual(got, expected);
}

function startDeploy(commit) {
  const log = openSync(`${BASE}/logs/deploy.log`, "a");
  // setsid -f: tách hẳn khỏi cây tiến trình của webhook – deploy.sh khởi động lại webhook ở cuối
  // (PM2 dừng cả tiến trình con) mà không làm dừng chính lần deploy đó
  const child = spawn("setsid", ["-f", "bash", `${BASE}/app/deploy/auto-deploy.sh`, BRANCH, commit], {
    detached: true,
    stdio: ["ignore", log, log],
  });
  child.unref();
}

const send = (res, code, text) => {
  res.writeHead(code, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
};

http
  .createServer((req, res) => {
    if (req.method !== "POST") return send(res, 405, "Method not allowed");
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) req.destroy();
      else chunks.push(c);
    });
    req.on("end", () => {
      const body = Buffer.concat(chunks);
      if (!validSignature(body, req.headers["x-hub-signature-256"])) return send(res, 401, "Bad signature");

      const event = req.headers["x-github-event"];
      if (event === "ping") return send(res, 200, "pong");
      if (event !== "push") return send(res, 202, `Bỏ qua sự kiện ${event}`);

      let payload;
      try {
        payload = JSON.parse(body.toString("utf8"));
      } catch {
        return send(res, 400, "Body phải là JSON (Content type: application/json)");
      }
      if (payload.ref !== `refs/heads/${BRANCH}`) return send(res, 202, `Bỏ qua ${payload.ref}`);
      if (payload.deleted) return send(res, 202, "Bỏ qua: nhánh bị xoá");

      const commit = String(payload.after ?? "").slice(0, 40);
      console.log(`${new Date().toISOString()} push ${BRANCH} ${commit} → deploy`);
      try {
        startDeploy(commit);
      } catch (err) {
        // Vd. logs/deploy.log thuộc root (chạy tay bằng root) → huyhoa không ghi được
        console.error("Không chạy được deploy:", err);
        return send(res, 500, `Không chạy được deploy: ${err.code ?? err.message}`);
      }
      send(res, 202, `Đang deploy ${commit.slice(0, 7)} (xem ${BASE}/logs/deploy.log)`);
    });
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Webhook nghe ở 127.0.0.1:${PORT}`));
