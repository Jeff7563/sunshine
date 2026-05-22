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
  displayValue?: string;
  displayKey?: string;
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
}

const LookupInput = <T extends object>({
  label,
  placeholder,
  value,
  displayValue,
  displayKey,
  onChange,
  onSelect,
  lookupColumns,
  lookupData,
  lookupTitle,
  required = false,
  lazy = false,
  selectOnRowClick = false,
}: LookupInputProps<T>) => {
  const [showModal, setShowModal] = useState(false);
  const [internalDisplayValue, setInternalDisplayValue] = useState("");

  const handleLookupSelect = (item: T) => {
    onSelect(item);
    if (displayKey) {
      const displaySource = item as Record<string, unknown>;
      setInternalDisplayValue(String(displaySource[displayKey] ?? ""));
    }
    setShowModal(false);
  };

  const inputDisplayValue = displayValue ?? internalDisplayValue ?? value;

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-600 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="flex w-full group">
        <input
          type="text"
          placeholder={placeholder}
          value={inputDisplayValue}
          onChange={(e) => onChange(e.target.value)}
          className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all"
        />

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
        >
          <TbFolder className="w-4 h-4" />
        </button>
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
