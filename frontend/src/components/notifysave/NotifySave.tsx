import { useState } from "react";
import { FaFloppyDisk } from "react-icons/fa6";
import ConfirmSubmitModal from "@/components/modals/ConfirmSubmitModal";
import type React from "react";

export interface NotifySaveHeaderConfig {
  editingId: number | string | null;
  onCancel: () => void;
  onSubmit: () => void;
  /** บันทึกฉบับร่าง — ไม่ส่งอนุมัติ แก้ไขต่อได้ภายหลัง */
  onDraft?: () => void;
  formData?: any;
  onBeforeSubmit?: () => Promise<any> | any;
  disabled?: boolean;
  submitLabel?: string;
  draftLabel?: string;
  ConfirmModalComponent?: React.ComponentType<{
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    data: any;
    title?: string;
    description?: string;
  }>;
  confirmTitle?: string;
  confirmDescription?: string;
  draftConfirmTitle?: string;
  draftConfirmDescription?: string;
  triggerId?: string;
  draftTriggerId?: string;
}

interface NotifySaveProps extends NotifySaveHeaderConfig {
  hideButtons?: boolean;
}

type SaveAction = "submit" | "draft";

const NotifySave = ({
  editingId,
  onCancel,
  onSubmit,
  onDraft,
  formData,
  onBeforeSubmit,
  disabled = false,
  submitLabel,
  draftLabel = "บันทึกฉบับร่าง",
  ConfirmModalComponent,
  confirmTitle,
  confirmDescription,
  draftConfirmTitle = "ตรวจสอบข้อมูลฉบับร่าง",
  draftConfirmDescription = "ข้อมูลจะถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้ภายหลัง",
  hideButtons = false,
  triggerId,
  draftTriggerId,
}: NotifySaveProps) => {
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState<any>(null);
  const [pendingAction, setPendingAction] = useState<SaveAction>("submit");
  const Modal = ConfirmModalComponent ?? ConfirmSubmitModal;
  const submitButtonId = triggerId || "notifysave-submit-btn";
  const draftButtonId = draftTriggerId || "notifysave-draft-btn";

  const openPreviewModal = async (action: SaveAction) => {
    let currentData = formData;

    if (action === "submit" && onBeforeSubmit) {
      const result = await onBeforeSubmit();
      if (!result) return;

      if (typeof result === "object" && result !== null) {
        currentData = result;
      }
    }

    if (currentData) {
      setPendingAction(action);
      setModalData(currentData);
      setShowModal(true);
      return;
    }

    if (action === "draft") {
      onDraft?.();
    } else {
      onSubmit();
    }
  };

  const handleInitialSubmit = () => openPreviewModal("submit");
  const handleInitialDraft = () => openPreviewModal("draft");

  const handleConfirm = () => {
    setShowModal(false);
    if (pendingAction === "draft") {
      onDraft?.();
    } else {
      onSubmit();
    }
  };

  const modalTitle =
    pendingAction === "draft" ? draftConfirmTitle : confirmTitle;
  const modalDescription =
    pendingAction === "draft" ? draftConfirmDescription : confirmDescription;

  const submitButtonLabel =
    submitLabel ?? (editingId !== null ? "อัพเดทข้อมูล" : "บันทึกข้อมูล");

  return (
    <>
      {hideButtons ? (
        <>
          <button
            id={submitButtonId}
            onClick={handleInitialSubmit}
            type="button"
            disabled={disabled}
            className="hidden"
          />
          {onDraft && (
            <button
              id={draftButtonId}
              onClick={handleInitialDraft}
              type="button"
              disabled={disabled}
              className="hidden"
            />
          )}
        </>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 pt-5">
          <button
            onClick={onCancel}
            type="button"
            disabled={disabled}
            className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
          >
            ยกเลิก
          </button>
          {onDraft && (
            <button
              onClick={handleInitialDraft}
              type="button"
              disabled={disabled}
              className="px-6 py-2.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95"
            >
              {draftLabel}
            </button>
          )}
          <button
            id={submitButtonId}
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
                {submitButtonLabel}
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
          title={modalTitle}
          description={modalDescription}
        />
      )}
    </>
  );
};

export default NotifySave;
