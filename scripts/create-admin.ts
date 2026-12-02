/**
 * Tạo hoặc đổi mật khẩu tài khoản admin.
 *   npx tsx scripts/create-admin.ts email@cuahang.vn        → hỏi mật khẩu (gõ không hiện ra màn hình)
 *   npx tsx scripts/create-admin.ts --from-env              → dùng DEV_ADMIN_EMAIL / DEV_ADMIN_PASSWORD trong .env (chỉ cho môi trường dev)
 */
import "dotenv/config";
import readline from "node:readline";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }, { schema: process.env.DB_SCHEMA ?? "huyhoa" }),
});

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    let muted = false;
    out._writeToOutput = (s: string) => {
      if (!muted || s.includes("\n")) out.output.write(muted ? "\n" : s);
    };
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  let email: string | undefined;
  let password: string | undefined;

  if (process.argv[2] === "--from-env") {
    if (!process.env.DB_SCHEMA?.endsWith("_dev")) throw new Error("--from-env chỉ dùng cho schema dev");
    email = process.env.DEV_ADMIN_EMAIL;
    password = process.env.DEV_ADMIN_PASSWORD;
  } else {
    email = process.argv[2];
    if (!email) throw new Error("Thiếu email. Ví dụ: npx tsx scripts/create-admin.ts admin@huyhoa.vn");
    password = await askHidden("Mật khẩu mới (ít nhất 10 ký tự): ");
    const again = await askHidden("Nhập lại mật khẩu: ");
    if (password !== again) throw new Error("Hai lần nhập không khớp");
  }

  if (!email || !password) throw new Error("Thiếu email hoặc mật khẩu");
  if (password.length < 10) throw new Error("Mật khẩu cần ít nhất 10 ký tự");

  email = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const user = await db.user.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash, name: "Quản trị" },
  });
  console.log(`Đã lưu tài khoản admin: ${user.email} (schema ${process.env.DB_SCHEMA})`);
}

main()
  .catch((e) => {
    console.error("Lỗi:", (e as Error).message);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
