"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
  Redo2,
  Underline,
  Undo2,
} from "lucide-react";
import { uploadEditorImage } from "@/app/admin/actions/media";
import { cn } from "@/lib/cn";

/**
 * Trình soạn thảo bài viết (Tiptap). Giá trị HTML được ghi vào <input type="hidden" name={name}>
 * để gửi cùng form; server sẽ làm sạch (sanitize) trước khi lưu.
 */
export function RichEditor({ name, defaultValue = "", minHeight = 320 }: { name: string; defaultValue?: string; minHeight?: number }) {
  const [html, setHtml] = useState(defaultValue);
  const editor = useEditor({
    immediatelyRender: false, // tránh lệch HTML giữa server và trình duyệt
    shouldRerenderOnTransaction: true, // cập nhật trạng thái nút trên thanh công cụ
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image,
    ],
    content: defaultValue,
    editorProps: {
      attributes: {
        class: "prose-content max-w-none px-4 py-4 outline-none",
        style: `min-height:${minHeight}px`,
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white focus-within:border-yellow focus-within:ring-2 focus-within:ring-yellow/40">
      <input type="hidden" name={name} value={html} />
      {editor ? <Toolbar editor={editor} /> : <div className="h-11 border-b border-line bg-cream" />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const btn = (active: boolean) =>
    cn("flex size-8 items-center justify-center rounded-lg transition", active ? "bg-yellow text-ink" : "text-body hover:bg-beige hover:text-ink");

  async function onPickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await uploadEditorImage(fd);
    setUploading(false);
    if (res.url) editor.chain().focus().setImage({ src: res.url, alt: file.name.replace(/\.[^.]+$/, "") }).run();
    else window.alert(res.error ?? "Không tải được ảnh");
  }

  function onLink() {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Nhập đường dẫn (để trống để bỏ link):", prev ?? "https://");
    if (url === null) return;
    if (!url.trim() || url === "https://") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  const items: { icon: typeof Bold; label: string; active?: boolean; run: () => void }[] = [
    { icon: Heading2, label: "Tiêu đề lớn", active: editor.isActive("heading", { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { icon: Heading3, label: "Tiêu đề nhỏ", active: editor.isActive("heading", { level: 3 }), run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { icon: Bold, label: "In đậm", active: editor.isActive("bold"), run: () => editor.chain().focus().toggleBold().run() },
    { icon: Italic, label: "In nghiêng", active: editor.isActive("italic"), run: () => editor.chain().focus().toggleItalic().run() },
    { icon: Underline, label: "Gạch chân", active: editor.isActive("underline"), run: () => editor.chain().focus().toggleUnderline().run() },
    { icon: List, label: "Danh sách", active: editor.isActive("bulletList"), run: () => editor.chain().focus().toggleBulletList().run() },
    { icon: ListOrdered, label: "Danh sách số", active: editor.isActive("orderedList"), run: () => editor.chain().focus().toggleOrderedList().run() },
    { icon: Quote, label: "Trích dẫn", active: editor.isActive("blockquote"), run: () => editor.chain().focus().toggleBlockquote().run() },
    { icon: Link2, label: "Chèn link", active: editor.isActive("link"), run: onLink },
    { icon: Minus, label: "Đường kẻ ngang", run: () => editor.chain().focus().setHorizontalRule().run() },
  ];

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-line bg-cream px-2 py-1.5">
      {items.map((it) => (
        <button key={it.label} type="button" title={it.label} aria-label={it.label} onClick={it.run} className={btn(!!it.active)}>
          <it.icon className="size-4" />
        </button>
      ))}
      <button type="button" title="Chèn ảnh" aria-label="Chèn ảnh" onClick={() => fileRef.current?.click()} className={btn(false)} disabled={uploading}>
        {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
      </button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickImage} />
      <span className="mx-1 h-5 w-px bg-line" />
      <button type="button" title="Hoàn tác" aria-label="Hoàn tác" onClick={() => editor.chain().focus().undo().run()} className={btn(false)}>
        <Undo2 className="size-4" />
      </button>
      <button type="button" title="Làm lại" aria-label="Làm lại" onClick={() => editor.chain().focus().redo().run()} className={btn(false)}>
        <Redo2 className="size-4" />
      </button>
    </div>
  );
}
