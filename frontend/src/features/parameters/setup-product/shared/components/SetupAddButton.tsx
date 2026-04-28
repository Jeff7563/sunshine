import { FaPlus } from 'react-icons/fa6';

interface SetupAddButtonProps {
  onClick: () => void;
  label?: string;
}

const SetupAddButton = ({ onClick, label = 'เพิ่มข้อมูล' }: SetupAddButtonProps) => (
  <div className="flex justify-end">
    <button
      onClick={onClick}
      className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
    >
      <FaPlus className="w-3 h-3" />
      {label}
    </button>
  </div>
);

export default SetupAddButton;
