import { useState } from 'react';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import LookupModal, { type LookupColumn } from '../../stock/components/LookupModal';

interface LookupInputProps {
  label: string;
  placeholder: string;
  value: string;
  displayValue: string;
  onChange: (value: string) => void;
  onSelect: (item: Record<string, unknown>) => void;
  lookupColumns: LookupColumn[];
  lookupData: Record<string, unknown>[];
  lookupTitle: string;
}

const LookupInput = ({
  label,
  placeholder,
  value,
  displayValue,
  onChange,
  onSelect,
  lookupColumns,
  lookupData,
  lookupTitle,
}: LookupInputProps) => {
  const [showModal, setShowModal] = useState(false);

  const handleLookupSelect = (item: Record<string, unknown>) => {
    onSelect(item);
    setShowModal(false);
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-600 mb-1.5">
        {label}
      </label>
      <div className="flex w-full group">
        <input
          type="text"
          placeholder={placeholder}
          value={displayValue || value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all"
        />

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
        >
          <FaMagnifyingGlass className="w-4 h-4" />
        </button>
      </div>

      <LookupModal
        open={showModal}
        title={lookupTitle}
        columns={lookupColumns}
        data={lookupData}
        onSelect={handleLookupSelect}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
};

export default LookupInput;
