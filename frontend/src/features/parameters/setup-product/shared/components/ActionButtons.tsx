import { TbEdit, TbTrash } from 'react-icons/tb';

interface ActionButtonsProps {
  onEdit: () => void;
  onDelete: () => void;
}

/** Standard Edit + Delete icon button pair used in every setup table row */
const ActionButtons = ({ onEdit, onDelete }: ActionButtonsProps) => (
  <div className="flex items-center justify-center gap-2">
    <button
      onClick={onEdit}
      className="p-2 rounded-lg text-primary-600 hover:bg-primary-50 hover:text-primary-700 transition-colors"
      title="แก้ไข"
    >
      <TbEdit className="w-4 h-4" />
    </button>
    <button
      onClick={onDelete}
      className="p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
      title="ลบ"
    >
      <TbTrash className="w-4 h-4" />
    </button>
  </div>
);

export default ActionButtons;
