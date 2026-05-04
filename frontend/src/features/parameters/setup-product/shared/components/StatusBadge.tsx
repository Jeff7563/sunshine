interface StatusBadgeProps {
  isActive?: boolean;
}

/** V4 — pill badge with border, px-3 py-1 text-xs font-bold rounded-full */
const StatusBadge = ({ isActive }: StatusBadgeProps) => (
  <span
    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
      isActive !== false
        ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
        : 'bg-gray-100 text-gray-500 border-gray-200'
    }`}
  >
    {isActive !== false ? '✓ เปิดใช้งาน' : '✕ ปิดใช้งาน'}
  </span>
);

export default StatusBadge;
