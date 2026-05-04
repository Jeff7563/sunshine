import { FaPlus } from 'react-icons/fa6';

interface SetupAddButtonProps {
  onClick: () => void;
  label?: string;
}

const SetupAddButton = ({ onClick, label = 'เพิ่มข้อมูล' }: SetupAddButtonProps) => (
  <div className="flex justify-end">
    <button
      onClick={onClick}
      className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all active:scale-95"
    >
      <FaPlus size={12} />
      {label}
    </button>
  </div>
);

export default SetupAddButton;
