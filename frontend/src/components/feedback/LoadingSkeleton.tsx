//// Skeleton Loading Components
//// ใช้สำหรับแสดง UI โหลดข้อมูลชั่วคราวระหว่างรอข้อมูลจาก API
//// เพื่อให้หน้าจอไม่ว่างและช่วยให้ UX ดูลื่นไหลขึ้น

interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className }: SkeletonProps) => (
  <div className={`bg-gray-100/80 animate-pulse rounded-xl ${className}`} />
);

export const TableSkeleton = ({
  rows = 5,
  cols = 5,
}: {
  rows?: number;
  cols?: number;
}) => (
  <div className="w-full space-y-4">
    <div className="flex gap-4 mb-6">
      {Array(cols)
        .fill(0)
        .map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
    </div>
    {Array(rows)
      .fill(0)
      .map((_, i) => (
        <div key={i} className="flex gap-4 border-t border-gray-50 pt-4">
          {Array(cols)
            .fill(0)
            .map((_, j) => (
              <Skeleton key={j} className="h-10 flex-1" />
            ))}
        </div>
      ))}
  </div>
);

export const CardSkeleton = () => (
  <div className="bg-white border border-gray-100 rounded-3xl p-8 space-y-4 shadow-sm">
    <div className="flex items-center gap-4">
      <Skeleton className="w-12 h-12 rounded-2xl" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
    <div className="pt-4 space-y-3">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  </div>
);

export const LoadingSkeleton = () => (
  <div className="space-y-8 p-8 animate-in fade-in duration-500">
    {/* Summary Cards */}
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {Array(4)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            className="bg-white border border-gray-100 rounded-3xl p-8 space-y-3"
          >
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-8 w-2/3" />
          </div>
        ))}
    </div>

    {/* Table Area */}
    <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
      <div className="bg-gray-950 p-6 flex justify-between items-center">
        <div className="flex gap-4 items-center">
          <Skeleton className="w-10 h-10 bg-gray-800" />
          <Skeleton className="h-6 w-48 bg-gray-800" />
        </div>
        <Skeleton className="h-10 w-64 bg-gray-800" />
      </div>
      <div className="p-8">
        <TableSkeleton rows={8} cols={6} />
      </div>
    </div>
  </div>
);

export const DashboardSkeleton = LoadingSkeleton;
