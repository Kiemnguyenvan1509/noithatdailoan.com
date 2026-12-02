import { getContact } from "@/lib/settings";
import { formatPhone, telHref, zaloHref } from "@/lib/contact";
import { CalendarDays, Phone } from "lucide-react";
import { getAllPosts, getPost } from "@/lib/catalog";
import { site } from "@/config/site";
import { Breadcrumb } from "@/components/ui/PageBanner";
import { PostCard, formatDate } from "@/components/ui/PostCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SmartImage } from "@/components/ui/SmartImage";
import { ButtonLink } from "@/components/ui/Button";
import { ShareButtons } from "../ShareButtons";
import { JsonLd, articleSchema, breadcrumbSchema } from "../JsonLd";

export async function PostView({ slug }: { slug: string }) {
  const c = await getContact();
  const post = await getPost(slug);
  if (!post) return null;
  const others = (await getAllPosts()).filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <>
      <JsonLd
        data={[articleSchema(post), breadcrumbSchema([{ label: "Tin tức", href: "/tin-tuc" }, { label: post.title }], `/${post.slug}`)]}
      />
      <article className="container-site max-w-3xl py-8 md:py-12">
        <Breadcrumb items={[{ label: "Tin tức", href: "/tin-tuc" }, { label: post.title }]} />
        <h1 className="mt-4 text-3xl leading-tight md:text-[2.6rem]">{post.title}</h1>
        <p className="mt-4 flex items-center gap-2 text-sm">
          <CalendarDays className="size-4 text-brown" /> {formatDate(post.publishedAt)} · {site.name}
        </p>
        {post.thumbnail && (
          <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-xl2">
            <SmartImage src={post.thumbnail} alt={post.title} priority sizes="(max-width: 768px) 100vw, 768px" />
          </div>
        )}

        {/* Nội dung HTML do admin nhập – sẽ được làm sạch khi lưu ở trang quản trị */}
        <div className="prose-content mt-8" dangerouslySetInnerHTML={{ __html: post.content }} />

        <div className="mt-10 rounded-xl2 bg-ink p-6 text-white md:p-8">
          <p className="text-xs font-bold tracking-[0.18em] text-yellow uppercase">Showroom chính hãng</p>
          <h2 className="mt-2 text-xl text-white md:text-2xl">Cần tư vấn chọn tủ? Gọi ngay cho Huy Hoa</h2>
          <p className="mt-2 text-sm text-beige/75">{c.address}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href={telHref(c.hotline)}>
              <Phone className="size-4" /> {formatPhone(c.hotline)}
            </ButtonLink>
            <ButtonLink href={zaloHref(c.zalo)} variant="zalo">
              Chat Zalo
            </ButtonLink>
          </div>
        </div>

        <ShareButtons path={`/${post.slug}`} title={post.title} />
      </article>

      {others.length > 0 && (
        <section className="bg-beige py-14">
          <div className="container-site">
            <SectionTitle title="Bài viết khác" align="left" />
            <div className="grid gap-5 md:grid-cols-3">
              {others.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export async function postMeta(slug: string) {
  const p = await getPost(slug);
  if (!p) return null;
  return { title: p.seoTitle || p.title, description: p.seoDesc || p.excerpt || undefined, image: p.thumbnail ?? undefined };
}
