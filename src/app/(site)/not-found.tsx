import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-site flex flex-col items-center py-24 text-center">
      <SearchX className="size-16 text-yellow" />
      <h1 className="mt-6 text-3xl md:text-4xl">Không tìm thấy trang</h1>
      <p className="mt-3 max-w-md">Trang bạn tìm có thể đã đổi địa chỉ hoặc không còn tồn tại.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Về trang chủ</ButtonLink>
        <ButtonLink href="/san-pham" variant="outline">
          Xem sản phẩm
        </ButtonLink>
      </div>
    </section>
  );
}
