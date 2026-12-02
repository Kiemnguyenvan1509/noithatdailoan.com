import "server-only";
import { db } from "./db";

/** Danh mục dạng phẳng có thụt lề ("— Tủ Em Bé") cho ô chọn trong admin. */
export async function categoryOptions(excludeId?: number) {
  const rows = await db.category.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }], select: { id: true, name: true, parentId: true } });
  const out: { id: number; label: string; depth: number }[] = [];
  const walk = (parentId: number | null, depth: number) => {
    for (const r of rows.filter((x) => x.parentId === parentId)) {
      if (r.id === excludeId) continue;
      out.push({ id: r.id, label: `${"— ".repeat(depth)}${r.name}`, depth });
      walk(r.id, depth + 1);
    }
  };
  walk(null, 0);
  return out;
}
