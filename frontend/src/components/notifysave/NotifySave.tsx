import { useMemo, useState } from 'react';
import { FaFloppyDisk } from 'react-icons/fa6';
import ConfirmSubmitModal from '@/components/modals/ConfirmSubmitModal';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface NotifySaveProps {
  editingId: number | null;
  onCancel: () => void;
  onSubmit: () => void;
  formData?: any;
  onBeforeSubmit?: () => Promise<any> | any;
}

const NotifySave = ({ editingId, onCancel, onSubmit, formData, onBeforeSubmit }: NotifySaveProps) => {
  const { account } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState<any>(null);

  const companyDisplayName = useMemo(() => {
    const companyFromAccount = account?.companies?.find(
      (c) => c.company_id === account?.company_id
    )?.company_name;

    const branchName = account?.branch_name;

    if (companyFromAccount && branchName) return `${companyFromAccount} • ${branchName}`;
    if (companyFromAccount) return companyFromAccount;
    if (branchName) return branchName;

    if (typeof window !== 'undefined') {
      const storedCompanyName = localStorage.getItem('browserTitle');
      if (storedCompanyName) return storedCompanyName;
    }

    return null;
  }, [account]);

  const handleInitialSubmit = async () => {
    let currentData = formData;
    
    if (onBeforeSubmit) {
      const result = await onBeforeSubmit();
      if (!result) return;
      
      // If onBeforeSubmit returns an object, use it as the data for confirmation
      if (typeof result === 'object' && result !== null) {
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
      <div className="mt-6 border-t border-gray-100 pt-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-xs text-gray-600">
            <p className="font-semibold text-gray-800">คุณกำลังจะบันทึกข้อมูลไปที่</p>
            <p className="text-sm font-bold text-gray-900">
              {companyDisplayName || 'ไม่พบข้อมูลบริษัท/สาขา'}
            </p>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onCancel}
              type="button"
              className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleInitialSubmit}
              type="button"
              className="px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary-200/50"
            >
              <FaFloppyDisk className="w-4 h-4" />
              {editingId !== null ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <ConfirmSubmitModal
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
