// Thông tin mặc định. Từ giai đoạn 4 các giá trị này sẽ đọc từ bảng Setting (sửa trong admin).

export const site = {
  name: "Nội Thất Nhựa Đài Loan Huy Hoa",
  shortName: "HUY HOA",
  tagline: "Nội thất nhựa Đài Loan",
  description:
    "Nội thất nhựa Đài Loan Huy Hoa – tủ quần áo, tủ bếp, tủ giày, giường, kệ tivi, bàn học. Chống nước, chống mối mọt, không cong vênh. Miễn phí vận chuyển & lắp đặt tại TP. Bà Rịa.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  hotline: "0945433379",
  hotlineDisplay: "0945 433 379",
  hotline2: "0376647252",
  hotline2Display: "0376 647 252",
  zalo: "0945433379",
  email: "huyhoa@gmail.com",
  address: "141 Trần Hưng Đạo, P. Phước Nguyên, TP. Bà Rịa, BR-VT",
  workingHours: "08:00 – 18:00 hằng ngày",
  facebook: "https://www.facebook.com/",
  mapUrl: "https://maps.google.com/?q=141+Tr%E1%BA%A7n+H%C6%B0ng+%C4%90%E1%BA%A1o+B%C3%A0+R%E1%BB%8Ba",
  footerAbout:
    "Nội thất nhựa Đài Loan Huy Hoa đồng hành cùng bạn trên mọi chặng đường, từ lên ý tưởng đến thi công hoàn thiện.",
} as const;

/**
 * Bản chạy thử (staging, vd. http://IP): đặt SITE_NOINDEX=true để Google KHÔNG lập chỉ mục.
 * Bỏ biến này (hoặc để false) khi chạy chính thức trên tên miền thật.
 */
export const noIndex = process.env.SITE_NOINDEX === "true";

export const zaloUrl =`https://zalo.me/${site.zalo}`;
export const telUrl = (phone: string = site.hotline) => `tel:${phone}`;

export type NavChild = { label: string; href: string };
export type NavCategory = { label: string; href: string; children?: NavChild[] };

export const productMenu: NavCategory[] = [
  {
    label: "Tủ quần áo",
    href: "/tu-quan-ao",
    children: [
      { label: "Tủ Em Bé", href: "/tu-em-be" },
      { label: "Tủ Nhựa Đài Loan", href: "/tu-nhua-dai-loan" },
      { label: "Tủ Cửa Lùa", href: "/tu-cua-lua" },
      { label: "Tủ 2 ngăn", href: "/tu-2-ngan" },
      { label: "Tủ 3 ngăn", href: "/tui-2-ngan" },
    ],
  },
  {
    label: "Nhựa Cao Cấp",
    href: "/nhua-cao-cap",
    children: [
      { label: "Tủ Bếp Nhựa Cao Cấp", href: "/tu-bep-nhua-cao-cao" },
      { label: "Giường Nhựa Cao Cấp", href: "/giuong-nhua-cao-cap" },
      { label: "Tủ Quần Áo Nhựa Cao Cấp", href: "/tu-quan-ao-nhua-cao-cap" },
    ],
  },
  { label: "Tủ bếp", href: "/tu-bep" },
  { label: "Tủ giày", href: "/tu-giay" },
  { label: "Giường", href: "/giuong" },
  { label: "Kệ tivi", href: "/ke-tivi" },
  {
    label: "Các Loại Bàn",
    href: "/ban-hoc",
    children: [
      { label: "Bàn Trang Điểm", href: "/ban-trang-diem" },
      { label: "Bàn Học Sinh", href: "/ban-hoc-sinh" },
    ],
  },
  { label: "Kệ trang trí", href: "/ke-trang-tri" },
];

export const mainNav = [
  { label: "Trang chủ", href: "/" },
  { label: "Giới thiệu", href: "/gioi-thieu" },
  { label: "Sản phẩm", href: "/san-pham", mega: true },
  { label: "Khuyến mãi", href: "/khuyen-mai" },
  { label: "Tin tức", href: "/tin-tuc" },
  { label: "Liên hệ", href: "/lien-he" },
] as const;

export const policyLinks = [
  { label: "Bảo vệ thông tin khách hàng", href: "/chinh-sach-bao-ve-thong-tin-ca-nhan-cua-nguoi-tieu-dung" },
  { label: "Chính sách bảo hành", href: "/chinh-sach-bao-hanh" },
  { label: "Vận chuyển", href: "/van-chuyen" },
];
