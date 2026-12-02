import { getContact } from "@/lib/settings";
import { zaloHref } from "@/lib/contact";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

/** Dải đen cuối trang danh sách: mời khách đặt theo yêu cầu. */
export async function CtaStrip({
  title = "Không tìm thấy mẫu ưng ý? Huy Hoa nhận thiết kế theo yêu cầu",
}: {
  title?: string;
}) {
  const c = await getContact();
  return (
    <section className="bg-ink">
      <div className="container-site flex flex-col items-start justify-between gap-5 py-10 md:flex-row md:items-center">
        <h2 className="max-w-2xl text-xl text-white md:text-2xl">{title}</h2>
        <div className="flex gap-3">
          <ButtonLink href="/lien-he#tu-van" variant="outline-light">
            Tư vấn ngay
          </ButtonLink>
          <ButtonLink href={zaloHref(c.zalo)}>
            Chat Zalo <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
