//// Lookup Input Component
//// ใช้สำหรับค้นหาและเลือกข้อมูลผ่าน Lookup Modal
//// โดยมี input field สำหรับแสดงค่าที่เลือก และปุ่มเปิด popup ค้นหาข้อมูล

import { useState } from "react";
import { TbFolder } from "react-icons/tb";
import LookupModal, { type LookupColumn } from "./LookupModal";

interface LookupInputProps<T extends object> {
  label: string;
  placeholder: string;
  value: string;
  displayValue: string;
  onChange: (value: string) => void;
  onSelect: (item: T) => void;
  lookupColumns: LookupColumn[];
  lookupData: T[];
  lookupTitle: string;
  required?: boolean;
  /** lazy mode: ไม่แสดงข้อมูลจนกว่าจะกดค้นหา (ป้องกัน data overload) */
  lazy?: boolean;
  /** เลือกจากการคลิกแถวครั้งเดียวแล้วปิด modal ทันที */
  selectOnRowClick?: boolean;
  /** callback เมื่อกดปุ่มเพิ่มข้อมูลใหม่ */
  onAdd?: () => void;
  // displayKey?: string; // กรณีต้องการระบุ key สำหรับแสดงผลใน input แทนการใช้ displayValue ตรงๆ
}

const LookupInput = <T extends object>({
  label,
  placeholder,
  value,
  displayValue,
  onChange,
  onSelect,
  lookupColumns,
  lookupData,
  lookupTitle,
  required = false,
  lazy = false,
  selectOnRowClick = false,
  onAdd,
}: LookupInputProps<T>) => {
  const [showModal, setShowModal] = useState(false);


  const handleLookupSelect = (item: T) => {
    onSelect(item);
    setShowModal(false);
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-600 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="flex w-full group items-center gap-2">
        <div className="flex flex-grow shadow-sm">
          <input
            type="text"
            placeholder={placeholder}
            value={displayValue || value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
          />

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="bg-primary-500 hover:bg-primary-600 px-4 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-primary-500"
          >
            <TbFolder className="w-4 h-4" />
          </button>
        </div>

        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="shrink-0 bg-white hover:bg-primary-50 text-primary-500 border border-primary-200 hover:border-primary-500 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 shadow-sm flex items-center gap-1"
          >
            <span>+ เพิ่ม</span>
          </button>
        )}
      </div>

      <LookupModal
        open={showModal}
        title={lookupTitle}
        columns={lookupColumns}
        data={lookupData}
        onSelect={handleLookupSelect}
        onClose={() => setShowModal(false)}
        lazy={lazy}
        selectOnRowClick={selectOnRowClick}
      />
    </div>
  );
};

export default LookupInput;
