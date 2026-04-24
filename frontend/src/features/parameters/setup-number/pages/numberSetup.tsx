import React from 'react';
import Swal from 'sweetalert2';
import { LuSave, LuSettings } from 'react-icons/lu';
import DocumentCodesTable from '../components/DocumentCodesTable';
import FormatConfigPanel from '../components/FormatConfigPanel';
import TabsBar from '../components/TabsBar';
import { useNumberSetup } from '../hooks/useNumberSetup';

const NumberSetup: React.FC = () => {
  const {
    tabs,
    activeTab,
    setActiveTab,
    activeTabLabel,
    activeDocumentCodes,
    formatConfig,
    updateFormatConfig,
    handleCodeChange,
    toggleRun,
    getValidationMessage,
    segments,
  } = useNumberSetup();

  const handleSave = async (): Promise<void> => {
    const validationMessage = getValidationMessage();

    if (validationMessage) {
      await Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ถูกต้อง',
        text: validationMessage,
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    await Swal.fire({
      icon: 'success',
      title: 'บันทึกสำเร็จ',
      text: `บันทึกการตั้งค่าหมวด ${activeTabLabel} เรียบร้อยแล้ว`,
      confirmButtonText: 'รับทราบ',
      confirmButtonColor: '#f97316',
    });
  };

  return (
    <div className="m-4 min-h-screen w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
      <div className="flex items-center gap-3 bg-orangeUKH p-4 text-white">
        <LuSettings size={24} />
        <h1 className="text-xl font-bold uppercase tracking-wide">Setup รหัสเอกสาร</h1>
      </div>

      <FormatConfigPanel
        formatConfig={formatConfig}
        segments={segments}
        onFormatConfigChange={updateFormatConfig}
      />

      <TabsBar tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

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
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-orangeUKH px-6 py-2.5 font-bold text-white shadow-md shadow-orange-200 transition-all hover:bg-orange-600 active:scale-95 sm:w-32"
        >
          <LuSave size={18} />
          บันทึก
        </button>
      </div>
    </div>
  );
};

export default NumberSetup;