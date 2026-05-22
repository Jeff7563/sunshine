//// Inquiry Button Component
//// ใช้สำหรับเปิด Lookup Modal เพื่อค้นหาและเลือกข้อมูลจากตาราง

import { useState } from 'react';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import LookupModal from './LookupModal';
import type { LookupColumn } from './LookupModal';

interface InquiryButtonProps<T = any> {
  title: string;
  columns: LookupColumn[];
  data: T[];
  onSelect: (row: T) => void;
  /** lazy mode: ไม่แสดงข้อมูลจนกว่าจะกดค้นหา */
  lazy?: boolean;
  selectedRowId?: number | string | null;
  selectOnRowClick?: boolean;
  customTrigger?: (onClick: () => void) => React.ReactNode;
}

const InquiryButton = <T extends any>({ title, columns, data, onSelect, lazy = true, selectedRowId = null, selectOnRowClick = false, customTrigger }: InquiryButtonProps<T>) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {customTrigger ? customTrigger(() => setOpen(true)) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-10 px-5 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-semibold text-gray-700 flex items-center gap-2 transition-all shadow-sm"
        >
          <FaMagnifyingGlass size={16} />
          สอบถาม
        </button>
      )}
      <LookupModal
        open={open}
        title={title}
        columns={columns}
        data={data}
        lazy={lazy}
        selectedRowId={selectedRowId}
        selectOnRowClick={selectOnRowClick}
        onSelect={(row) => {
          onSelect(row);
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </>
  );
};

export default InquiryButton;
