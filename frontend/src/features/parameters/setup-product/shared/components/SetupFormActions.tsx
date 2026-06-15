import { FaFloppyDisk } from 'react-icons/fa6';

interface SetupFormActionsProps {
  editingId: number | null;
  onCancel: () => void;
  onSubmit: () => void;
}

const SetupFormActions = ({ editingId, onCancel, onSubmit }: SetupFormActionsProps) => (
  <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
    <button
      onClick={onCancel}
      className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
    >
      ยกเลิก
    </button>
    <button
      onClick={onSubmit}
      className="px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary-200/50"
    >
      <FaFloppyDisk className="w-4 h-4" />
      {editingId !== null ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
    </button>
  </div>
);

export default SetupFormActions;
