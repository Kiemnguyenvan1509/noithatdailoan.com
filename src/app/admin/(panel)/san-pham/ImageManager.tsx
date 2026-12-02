"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, GripVertical, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { deleteProductImage, reorderProductImages, uploadProductImages } from "@/app/admin/actions/products";
import { FormMessage, type ActionResult } from "@/components/admin/client";
import { Card } from "@/components/admin/ui";
import { cn } from "@/lib/cn";

type Img = { id: number; url: string };

/**
 * Quản lý ảnh sản phẩm: tải nhiều ảnh, kéo thả (hoặc bấm mũi tên) để sắp xếp, xoá.
 * Ảnh đầu tiên là ảnh đại diện. Nằm trong form sản phẩm nhưng không gửi kèm form đó
 * (input file không có name, upload qua Server Action riêng).
 */
export function ImageManager({ productId, images }: { productId: number; images: Img[] }) {
  // Giữ thứ tự cục bộ để kéo thả mượt; đồng bộ lại khi server trả danh sách mới
  const [items, setItems] = useState(images);
  const [lastImages, setLastImages] = useState(images);
  if (lastImages !== images) {
    setLastImages(images);
    setItems(images);
  }
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [result, setResult] = useState<ActionResult>(null);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function persist(next: Img[]) {
    setItems(next);
    start(() => reorderProductImages(productId, next.map((i) => i.id)));
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    persist(next);
  }

  function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    start(async () => setResult(await uploadProductImages(productId, fd)));
  }

  return (
    <Card
      title={`Ảnh sản phẩm (${items.length})`}
      actions={
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={pending}
          className="inline-flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-white hover:bg-espresso disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          Thêm ảnh
        </button>
      }
    >
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
      <p className="mb-4 text-xs">
        Kéo thả để sắp xếp. <strong>Ảnh đầu tiên</strong> là ảnh đại diện. Ảnh tự nén sang WebP, tối đa 15MB/ảnh.
      </p>
      <div className="mb-3">
        <FormMessage state={result} />
      </div>

      {items.length === 0 ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line py-10 text-sm hover:border-yellow"
        >
          <ImagePlus className="size-8 text-brown" />
          Bấm để chọn ảnh (có thể chọn nhiều ảnh cùng lúc)
        </button>
      ) : (
        <ul className={cn("grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5", pending && "opacity-70")}>
          {items.map((img, i) => (
            <li
              key={img.id}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) move(dragIndex, i);
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={cn(
                "group relative aspect-square cursor-grab overflow-hidden rounded-xl border-2 bg-beige",
                i === 0 ? "border-yellow" : "border-transparent",
                dragIndex === i && "opacity-40",
              )}
            >
              <Image src={img.url} alt="" fill sizes="160px" className="pointer-events-none object-cover" />
              {i === 0 && (
                <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-full bg-yellow px-2 py-0.5 text-[10px] font-bold text-ink">
                  <Star className="size-3" /> Đại diện
                </span>
              )}
              <GripVertical className="absolute top-1.5 right-1.5 size-4 text-white drop-shadow" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/80 to-transparent p-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100">
                <div className="flex gap-1">
                  <IconBtn label="Lên trước" onClick={() => move(i, i - 1)} disabled={i === 0}>
                    <ArrowLeft className="size-3.5" />
                  </IconBtn>
                  <IconBtn label="Ra sau" onClick={() => move(i, i + 1)} disabled={i === items.length - 1}>
                    <ArrowRight className="size-3.5" />
                  </IconBtn>
                </div>
                <IconBtn
                  label="Xoá ảnh"
                  danger
                  onClick={() => {
                    if (!window.confirm("Xoá ảnh này?")) return;
                    setItems(items.filter((x) => x.id !== img.id));
                    start(() => deleteProductImage(img.id));
                  }}
                >
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function IconBtn({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex size-7 items-center justify-center rounded-full bg-white/90 text-ink disabled:opacity-30",
        danger && "text-red-600",
      )}
    >
      {children}
    </button>
  );
}
