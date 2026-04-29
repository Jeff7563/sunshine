import { useState } from 'react';
import { TbSearch } from 'react-icons/tb';
import LookupModal from './LookupModal';
import type { LookupColumn } from './LookupModal';

interface InquiryButtonProps {
  title: string;
  columns: LookupColumn[];
  data: any[];
  onSelect: (row: any) => void;
  /** lazy mode: ไม่แสดงข้อมูลจนกว่าจะกดค้นหา */
  lazy?: boolean;
  selectedRowId?: number | string | null;
  selectOnRowClick?: boolean;
  customTrigger?: (onClick: () => void) => React.ReactNode;
}

const InquiryButton = ({ title, columns, data, onSelect, lazy = true, selectedRowId = null, selectOnRowClick = false, customTrigger }: InquiryButtonProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {customTrigger ? customTrigger(() => setOpen(true)) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95"
        >
          <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">?</div>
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
