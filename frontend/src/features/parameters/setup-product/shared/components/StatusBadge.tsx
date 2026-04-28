interface StatusBadgeProps {
  isActive?: boolean;
}

/** Displays a green "เปิดใช้งาน" or gray "ปิดใช้งาน" pill badge */
const StatusBadge = ({ isActive }: StatusBadgeProps) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
      isActive !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
    }`}
  >
    {isActive !== false ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
  </span>
);

export default StatusBadge;
