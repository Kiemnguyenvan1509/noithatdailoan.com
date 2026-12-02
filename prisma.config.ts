import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migration chạy bằng kết nối trực tiếp (port 5432), schema lấy từ ?schema= trong URL.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? "",
  },
});
