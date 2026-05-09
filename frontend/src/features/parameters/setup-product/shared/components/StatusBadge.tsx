interface StatusBadgeProps {
  isActive?: boolean;
  onChange?: (value: boolean) => void;
  type?: 'status' | 'active';
}

/** Reusable status badge component - displays either "เปิดใช้งาน" or "ปิดใช้งาน" with toggle functionality */
const StatusBadge = ({ isActive, onChange, type = 'status' }: StatusBadgeProps) => {
  const statusText = type === 'active'
    ? (isActive !== false ? 'เปิดใช้งาน' : 'ปิดใช้งาน')
    : (isActive !== false ? 'เปิด' : 'ปิด');

  return (
    <button
      onClick={() => onChange?.(!isActive)}
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border cursor-pointer hover:opacity-80 ${
        isActive !== false
          ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
          : 'bg-gray-100 text-gray-500 border-gray-200'
      }`}
    >
      {isActive !== false ? '✓' : '✕'} {statusText}
    </button>
  );
};

export default StatusBadge;
