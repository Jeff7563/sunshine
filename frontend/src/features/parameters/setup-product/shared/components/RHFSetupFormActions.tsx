import { useState } from 'react';
import { FaFloppyDisk } from 'react-icons/fa6';
import { useFormContext } from 'react-hook-form';
import ConfirmSubmitModal from '@/components/modals/ConfirmSubmitModal';

interface RHFSetupFormActionsProps {
  editingId: number | null;
  onCancel: () => void;
  // We no longer need onSubmit because we can use useFormContext().handleSubmit!
  // Wait, the parent still needs to handle the actual API call.
  // So onSubmit is the function that gets called after validation.
  onSubmit: (data: any) => void;
}

const RHFSetupFormActions = ({ editingId, onCancel, onSubmit }: RHFSetupFormActionsProps) => {
  const { getValues, handleSubmit, formState: { isValid } } = useFormContext();
  const [showModal, setShowModal] = useState(false);

  // We wrap their onSubmit. 
  // Wait, if we use handleSubmit(onSubmit) it will validate first.
  // If valid, it calls our wrapper, which shows the modal.
  const handleValidationSuccess = () => {
    setShowModal(true);
  };

  const handleConfirm = () => {
    setShowModal(false);
    // actually submit!
    handleSubmit(onSubmit)();
  };

  return (
    <>
      <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
        <button
          onClick={onCancel}
          type="button"
          className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
        >
          ยกเลิก
        </button>
        <button
          // Click triggers validation. If it passes, handleValidationSuccess opens the modal.
          onClick={handleSubmit(handleValidationSuccess)}
          type="button"
          className="px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary-200/50"
        >
          <FaFloppyDisk className="w-4 h-4" />
          {editingId !== null ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
        </button>
      </div>

      {showModal && (
        <ConfirmSubmitModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirm}
          data={getValues()}
        />
      )}
    </>
  );
};

export default RHFSetupFormActions;
