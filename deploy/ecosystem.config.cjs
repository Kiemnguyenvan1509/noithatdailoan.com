// PM2: giữ web Next.js luôn chạy, tự khởi động lại khi lỗi hoặc khi VPS khởi động lại.
//   pm2 start deploy/ecosystem.config.cjs   (lần đầu)
//   pm2 reload huyhoa                       (sau mỗi lần deploy – không gián đoạn)
module.exports = {
  apps: [
    {
      name: "huyhoa",
      cwd: "/www/wwwroot/huyhoa/app",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3005 -H 127.0.0.1", // chỉ nghe nội bộ, Nginx đứng trước
      instances: 1, // 1 tiến trình: chống spam/đăng nhập đếm trong bộ nhớ hoạt động đúng
      exec_mode: "fork",
      max_memory_restart: "700M",
      env: {
        NODE_ENV: "production",
        TZ: "Asia/Ho_Chi_Minh",
      },
      // .env của ứng dụng được Next.js tự đọc trong thư mục cwd
      out_file: "/www/wwwroot/huyhoa/logs/out.log",
      error_file: "/www/wwwroot/huyhoa/logs/error.log",
      time: true,
    },
    {
      // Nhận webhook GitHub → tự deploy khi push lên main (xem deploy/webhook.mjs)
      //   pm2 start /www/wwwroot/huyhoa/app/deploy/ecosystem.config.cjs --only huyhoa-webhook
      name: "huyhoa-webhook",
      cwd: "/www/wwwroot/huyhoa",
      script: "/www/wwwroot/huyhoa/app/deploy/webhook.mjs",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "100M",
      env: { TZ: "Asia/Ho_Chi_Minh" },
      out_file: "/www/wwwroot/huyhoa/logs/webhook.log",
      error_file: "/www/wwwroot/huyhoa/logs/webhook.log",
      time: true,
    },
  ],
};
