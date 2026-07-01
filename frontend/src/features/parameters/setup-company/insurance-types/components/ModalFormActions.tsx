interface ModalFormActionsProps {
  onCancel: () => void;
  onSubmit: () => void;
  disabled?: boolean;
}

const ModalFormActions = ({
  onCancel,
  onSubmit,
  disabled = false,
}: ModalFormActionsProps) => (
  <div className="flex justify-end gap-3 pt-4">
    <button
      type="button"
      onClick={onCancel}
      disabled={disabled}
      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
    >
      ยกเลิก
    </button>
    <button
      type="button"
      onClick={onSubmit}
      disabled={disabled}
      className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
    >
      บันทึก
    </button>
  </div>
);

export default ModalFormActions;
