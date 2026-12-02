// Dữ liệu tạm lấy từ web cũ, chỉ dùng để dựng giao diện ở giai đoạn 1.
// Giai đoạn 2 sẽ chuyển sang database (seed) và xoá file này.
import type { ProductCardData } from "@/components/ui/ProductCard";
import type { PostCardData } from "@/components/ui/PostCard";

export const demoProducts: ProductCardData[] = [
  { name: "Kệ TV", slug: "ke-tv", sizes: ["Ngang 1m8"], isPromo: true },
  { name: "Kệ sách, Kệ túi xách", slug: "ke-sach-ke-tui-xach", isPromo: true },
  { name: "Tủ Bếp Nhựa Cao Cấp Vinco Plast", slug: "tu-bep-nhua-cao-cap-vinco-plast", sizes: ["Theo yêu cầu"], isPromo: true },
  { name: "Các Loại Bàn Trang Điểm", slug: "cac-loai-ban-trang-diem", sizes: ["Ngang 80cm"], isPromo: true },
  { name: "Tủ Giày Dép Ngang", slug: "tu-giay-dep-ngang", sizes: ["Ngang 1m", "Cao 1m"], isPromo: true },
  { name: "Bàn Học Sinh Ngang 1m", slug: "ban-hoc-sinh-ngang-1m", sizes: ["Ngang 1m"], isPromo: true },
  { name: "Tủ Nhựa Đài Loan Ngang 2m, Cao 1m8", slug: "tu-nhua-dai-loan-ngang-2m-cao-1m8", sizes: ["Ngang 2m", "Cao 1m8"], isNew: true },
  { name: "Tủ Nhựa Đài Loan Ngang 1m6, Cao 1m8, Sâu 45cm", slug: "tat-ca-tu-nhua-dai-loan", sizes: ["Ngang 1m6", "Cao 1m8", "Sâu 45cm"], isNew: true },
  { name: "Tủ Nhựa Đài Loan Cửa Lùa", slug: "tu-nhua-dai-loan-cua-lua", sizes: ["Ngang 1m8", "Cao 1m8"], isNew: true },
  { name: "Tủ Nhựa Đài Loan 3 Cánh", slug: "tu-nhua-dai-loan-3-canh-ngang-1m2-cao-1m8-sau-45cm", sizes: ["Ngang 1m2", "Cao 1m8", "Sâu 45cm"], isNew: true },
  { name: "Tủ Nhựa Đài Loan 2 Cánh", slug: "tu-nhua-dai-loan-3-canh", sizes: ["Ngang 80cm", "Cao 1m8", "Sâu 45cm"], isNew: true },
];

export const demoPosts: PostCardData[] = [
  {
    title: "Tủ Nhựa Đài Loan Huy Hoa Có Tốt Không?",
    slug: "tu-nhua-dai-loan-huy-hoa-co-tot-khong",
    excerpt:
      "Tủ nhựa Đài Loan Huy Hoa được làm từ nhựa Đài Loan cao cấp với 100% nhựa lõi rỗng, có độ bền cao và khả năng chịu lực tốt...",
    publishedAt: "2025-02-13",
  },
  {
    title: "Nội Thất Nhựa Huy Hoa Bà Rịa – Giải Pháp Hiện Đại Cho Không Gian Sống",
    slug: "noi-that-nhua-huy-hoa-ba-ria-giai-phap-hien-dai-cho-khong-gian-song",
    excerpt: "Nội thất nhựa ngày càng phổ biến nhờ độ bền cao, chống ẩm mốc, mẫu mã đa dạng và giá thành hợp lý...",
    publishedAt: "2025-02-13",
  },
  {
    title: "Nội Thất Nhựa Đài Loan Huy Hoa Bà Rịa – Xu Hướng Hiện Đại Cho Mọi Không Gian",
    slug: "noi-that-nhua-dai-loan-huy-hoa-ba-ria-xu-huong-hien-dai-cho-moi-khong-gian",
    excerpt: "Với công nghệ sản xuất tiên tiến, nội thất nhựa vừa tiện dụng vừa có tính thẩm mỹ cao...",
    publishedAt: "2025-02-13",
  },
  {
    title: "Ý Tưởng Sử Dụng 100% Nội Thất Nhựa Cao Cấp Cho Không Gian Sống Hiện Đại",
    slug: "y-tuong-su-dung-100-noi-that-nhua-cao-cap-cho-khong-gian-song-hien-dai-cua-noi-that-nhua-dai-loan-huy-hoa-ba-ria",
    excerpt: "Sử dụng toàn bộ nội thất nhựa Đài Loan giúp tối ưu không gian sống và phù hợp lối sống hiện đại...",
    publishedAt: "2025-02-13",
  },
];
