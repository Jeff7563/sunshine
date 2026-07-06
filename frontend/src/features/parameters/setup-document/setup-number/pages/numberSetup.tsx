import React from 'react';
import { PageTitle } from '@/components';
import Swal from 'sweetalert2';
import { LuSave, LuSettings } from 'react-icons/lu';
import DocumentCodesTable from '../components/DocumentCodesTable';
import TabsBar from '../components/TabsBar';
import type { TabId } from '@/regionAPI/doc/doc_number_setup/types';
import { useNumberSetup } from '@/regionAPI/doc/doc_number_setup/useNumberSetup';

export const NumberSetupContent: React.FC = () => {
  const {
    tabs,
    activeTab,
    setActiveTab,
    activeTabLabel,
    activeDocumentCodes,
    formatConfig,
    handleCodeChange,
    toggleRun,
    hasUnsavedChanges,
    getValidationMessage,
    saveActiveTab,
  } = useNumberSetup();

  const saveCurrentTab = async (showSuccessModal = true): Promise<boolean> => {
    const validationMessage = getValidationMessage();

    if (validationMessage) {
      await Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ถูกต้อง',
        text: validationMessage,
        confirmButtonText: 'ตกลง',
        confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      });
      return false;
    }

    const saveResult = saveActiveTab();
    if (!saveResult.ok) {
      await Swal.fire({
        icon: 'error',
        title: 'บันทึกไม่สำเร็จ',
        text: saveResult.errorMessage ?? 'ไม่สามารถบันทึกข้อมูลได้',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      });
      return false;
    }

    if (showSuccessModal) {
      await Swal.fire({
        icon: 'success',
        title: 'บันทึกสำเร็จ',
        text: `บันทึกการตั้งค่าหมวด ${activeTabLabel} เรียบร้อยแล้ว`,
        confirmButtonText: 'รับทราบ',
        confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      });
    }

    return true;
  };

  const handleSave = async (): Promise<void> => {
    await saveCurrentTab(true);
  };

  const handleTabChange = async (nextTab: TabId): Promise<void> => {
    if (nextTab === activeTab) {
      return;
    }

    if (!hasUnsavedChanges) {
      setActiveTab(nextTab);
      return;
    }

    const result = await Swal.fire({
      icon: 'warning',
      title: 'มีข้อมูลที่ยังไม่ได้บันทึก',
      text: `หมวด ${activeTabLabel} มีการเปลี่ยนแปลง ต้องการบันทึกก่อนเปลี่ยนแท็บหรือไม่?`,
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: 'บันทึกแล้วไปต่อ',
      denyButtonText: 'ไม่บันทึก',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      denyButtonColor: '#6b7280',
      cancelButtonColor: '#9ca3af',
    });

    if (result.isDismissed) {
      return;
    }

    if (result.isDenied) {
      setActiveTab(nextTab);
      return;
    }

    if (result.isConfirmed) {
      const saved = await saveCurrentTab(false);
      if (saved) {
        setActiveTab(nextTab);
      }
    }
  };

  return (
    <div className="m-4 min-h-screen w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
      <div className="flex items-center gap-3 bg-primary-500 p-4 text-primary-text">
        <LuSettings size={24} />
        <PageTitle className="text-white uppercase tracking-wide">Setup รหัสเอกสาร</PageTitle>
      </div>

      <TabsBar tabs={tabs} activeTab={activeTab} onTabChange={handleTabChange} />

      <DocumentCodesTable
        activeTabLabel={activeTabLabel}
        activeDocumentCodes={activeDocumentCodes}
        formatConfig={formatConfig}
        onCodeChange={handleCodeChange}
        onToggleRun={toggleRun}
      />

      <div className="flex flex-col items-center justify-center gap-4 p-4 sm:flex-row">
        <button
          type="button"
          onClick={handleSave}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-6 py-2.5 font-bold text-primary-text shadow-md shadow-primary-200 transition-all hover:bg-primary-600 active:scale-95 sm:w-32"
        >
          <LuSave size={18} />
          บันทึก
        </button>
      </div>
    </div>
  );
};

const NumberSetup: React.FC = () => <NumberSetupContent />;
export default NumberSetup;