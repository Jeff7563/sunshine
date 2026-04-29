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
          className="px-5 py-2 rounded-lg text-sm font-semibold border-2 border-blue-200 text-blue-600 bg-blue-50 hover:bg-blue-100 hover:border-blue-300 transition-all flex items-center gap-2 shadow-sm"
        >
          <TbSearch className="w-4 h-4" />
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
