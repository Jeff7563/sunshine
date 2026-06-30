

import { TbEdit } from 'react-icons/tb';

interface ActionButtonsProps {
  onEdit: () => void;

}


const ActionButtons = ({ onEdit,  }: ActionButtonsProps) => (
  <div className="flex items-center justify-center gap-2">
    <button
      onClick={onEdit}
      className="p-2 rounded-lg text-primary-500 hover:bg-primary-50 hover:text-primary-600 transition-colors"
      title="แก้ไข"
    >
      <TbEdit className="w-4 h-4" />
    </button>
    
  </div>
);

export default ActionButtons;
