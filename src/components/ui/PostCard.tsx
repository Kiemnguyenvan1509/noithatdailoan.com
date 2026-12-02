import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { SmartImage } from "./SmartImage";

export type PostCardData = {
  title: string;
  slug: string;
  thumbnail?: string | null;
  excerpt?: string | null;
  publishedAt: Date | string;
};

export function formatDate(d: Date | string) {
  return new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
}

export function PostCard({ post, variant = "default" }: { post: PostCardData; variant?: "default" | "featured" | "compact" }) {
  const href = `/${post.slug}`;

  if (variant === "compact") {
    return (
      <article className="group flex gap-4 rounded-card bg-white p-3 shadow-card transition hover:shadow-card-hover">
        <Link href={href} className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl bg-beige">
          <SmartImage src={post.thumbnail} alt={post.title} sizes="120px" />
        </Link>
        <div className="min-w-0">
          <DateTag date={post.publishedAt} />
          <h3 className="mt-1.5 line-clamp-2 text-sm leading-snug font-bold">
            <Link href={href} className="hover:text-brown">
              {post.title}
            </Link>
          </h3>
        </div>
      </article>
    );
  }

  const featured = variant === "featured";
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover">
      <Link href={href} className={cn("relative block overflow-hidden bg-beige", featured ? "aspect-[16/9]" : "aspect-[16/10]")}>
        <SmartImage
          src={post.thumbnail}
          alt={post.title}
          sizes={featured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <DateTag date={post.publishedAt} />
        <h3 className={cn("mt-2 leading-snug font-bold", featured ? "text-xl" : "line-clamp-2 text-base")}>
          <Link href={href} className="hover:text-brown">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && <p className="mt-2 line-clamp-2 text-sm">{post.excerpt}</p>}
        <Link href={href} className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold text-brown hover:gap-2">
          Xem thêm <ArrowRight className="size-4 transition-all" />
        </Link>
      </div>
    </article>
  );
}

function DateTag({ date }: { date: Date | string }) {
  return (
    <span className="inline-block rounded-full bg-yellow-soft px-2.5 py-0.5 text-[11px] font-bold text-espresso">
      {formatDate(date)}
    </span>
  );
}
