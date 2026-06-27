import { useState, useMemo } from "react";
import { TbFolder } from "react-icons/tb";
import LookupModal, { type LookupColumn } from "./LookupModal";

interface LookupInputProps<T extends object> {
  label: string;
  placeholder: string;
  value: string;
  displayValue: string;
  onChange?: (value: string) => void;
  onSelect: (item: T) => void;
  lookupColumns: LookupColumn[];
  lookupData: T[];
  lookupTitle: string;
  required?: boolean;
  lazy?: boolean;
  selectOnRowClick?: boolean;
  onAdd?: () => void;
  selectedRowId?: number | string | null;
  allowManualInput?: boolean;
}

const LookupInput = <T extends object>({
  label,
  placeholder,
  value,
  displayValue,
  onSelect,
  lookupColumns,
  lookupData,
  lookupTitle,
  required = false,
  lazy = false,
  selectOnRowClick = false,
  onChange,
  onAdd,
  selectedRowId = null,
  allowManualInput = false,
}: LookupInputProps<T>) => {
  const [showModal, setShowModal] = useState(false);

  const handleLookupSelect = (item: T) => {
    onSelect(item);

    setTimeout(() => {
      setShowModal(false);
    }, 50);
  };

  const memoizedLookupData = useMemo(() => {
    return Array.isArray(lookupData) ? lookupData : [];
  }, [lookupData]);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="flex w-full group items-center gap-2">
        <div className="flex flex-grow shadow-sm">
          <input
            type="text"
            readOnly={!allowManualInput}
            placeholder={placeholder}
            value={displayValue || value || ""}
            onClick={!allowManualInput ? () => setShowModal(true) : undefined}
            onChange={allowManualInput && onChange ? (e) => onChange(e.target.value) : undefined}
            className={`flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all ${allowManualInput ? 'bg-white cursor-text' : 'cursor-pointer bg-slate-50/50'}`}
          />

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="bg-primary-500 hover:bg-primary-600 px-4 flex items-center justify-center text-primary-text rounded-r-xl transition-all active:scale-95 border border-primary-500"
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
        data={memoizedLookupData}
        onSelect={handleLookupSelect}
        onClose={() => setShowModal(false)}
        lazy={lazy}
        selectOnRowClick={selectOnRowClick}
        selectedRowId={selectedRowId}
      />
    </div>
  );
};

export default LookupInput;
