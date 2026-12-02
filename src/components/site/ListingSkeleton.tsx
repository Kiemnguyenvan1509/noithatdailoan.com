/** Khung chờ khi đang tải danh sách (hiện trong lúc dữ liệu stream về). */
export function ListingSkeleton() {
  return (
    <div className="container-site grid gap-8 py-10 md:py-14 lg:grid-cols-[260px_1fr]">
      <div className="hidden h-96 animate-pulse rounded-card bg-white lg:block" />
      <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-card bg-white" />
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="container-site grid gap-8 py-10 lg:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-xl2 bg-white" />
      <div className="space-y-4">
        <div className="h-10 w-3/4 animate-pulse rounded-lg bg-white" />
        <div className="h-6 w-1/2 animate-pulse rounded-lg bg-white" />
        <div className="h-32 animate-pulse rounded-lg bg-white" />
      </div>
    </div>
  );
}
