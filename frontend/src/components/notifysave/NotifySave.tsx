import { useState } from "react";
import { FaFloppyDisk } from "react-icons/fa6";
import ConfirmSubmitModal from "@/components/modals/ConfirmSubmitModal";
import type React from "react";

interface NotifySaveProps {
  editingId: number | string | null;
  onCancel: () => void;
  onSubmit: () => void;
  formData?: any;
  onBeforeSubmit?: () => Promise<any> | any;
  disabled?: boolean;
  ConfirmModalComponent?: React.ComponentType<{
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    data: any;
  }>;
  hideButtons?: boolean;
  triggerId?: string;
}

/** Config for wiring StickyFormHeader save button → hidden NotifySave trigger. */
export type NotifySaveHeaderConfig = Pick<
  NotifySaveProps,
  | 'triggerId'
  | 'editingId'
  | 'onCancel'
  | 'onSubmit'
  | 'formData'
  | 'onBeforeSubmit'
  | 'disabled'
  | 'ConfirmModalComponent'
>;

const NotifySave = ({
  editingId,
  onCancel,
  onSubmit,
  formData,
  onBeforeSubmit,
  disabled = false,
  ConfirmModalComponent,
  hideButtons = false,
  triggerId,
}: NotifySaveProps) => {
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState<any>(null);
  const Modal = ConfirmModalComponent ?? ConfirmSubmitModal;

  const handleInitialSubmit = async () => {
    let currentData = formData;

    if (onBeforeSubmit) {
      const result = await onBeforeSubmit();
      if (!result) return;

      // If onBeforeSubmit returns an object, use it as the data for confirmation
      if (typeof result === "object" && result !== null) {
        currentData = result;
      }
    }

    if (currentData) {
      setModalData(currentData);
      setShowModal(true);
    } else {
      onSubmit();
    }
  };

  const handleConfirm = () => {
    setShowModal(false);
    onSubmit();
  };

  return (
    <>
      {hideButtons ? (
        <button
          id={triggerId || "notifysave-submit-btn"}
          onClick={handleInitialSubmit}
          type="button"
          disabled={disabled}
          className="hidden"
        />
      ) : (
        <div className="mt-6 flex items-center justify-end gap-3  pt-5">
        <button
          onClick={onCancel}
          type="button"
          disabled={disabled}
          className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
        >
          ยกเลิก
        </button>
        <button
          id={triggerId || "notifysave-submit-btn"}
          onClick={handleInitialSubmit}
          type="button"
          disabled={disabled}
          className="px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-primary-text rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary-200/50"
        >
          {disabled ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              กำลังบันทึก...
            </>
          ) : (
            <>
              <FaFloppyDisk className="w-4 h-4" />
              {editingId !== null ? "อัพเดทข้อมูล" : "บันทึกข้อมูล"}
            </>
          )}
        </button>
      </div>
      )}

      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirm}
          data={modalData || formData}
        />
      )}
    </>
  );
};

export default NotifySave;
