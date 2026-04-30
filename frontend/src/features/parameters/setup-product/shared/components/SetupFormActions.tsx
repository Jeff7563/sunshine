interface SetupFormActionsProps {
  editingId: number | null;
  onCancel: () => void;
  onSubmit: () => void;
}

const SetupFormActions = ({ editingId, onCancel, onSubmit }: SetupFormActionsProps) => (
  <div className="mt-6 flex items-center justify-end gap-3 border-t pt-5">
    <button
      onClick={onCancel}
      className="px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all"
    >
      ยกเลิก
    </button>
    <button
      onClick={onSubmit}
      className="bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 transition-all"
    >
      {editingId !== null ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
    </button>
  </div>
);

export default SetupFormActions;
