//// Inquiry Button Component
//// ใช้สำหรับเปิด Lookup Modal เพื่อค้นหาและเลือกข้อมูลจากตาราง

import { useState } from 'react';
import { TbSearch } from 'react-icons/tb';
import LookupModal from './LookupModal';
import type { LookupColumn } from './LookupModal';
import Button from './Button';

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
        <Button
          variant="outline"
          onClick={() => setOpen(true)}
          icon={TbSearch}
        >
          สอบถาม
        </Button>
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
