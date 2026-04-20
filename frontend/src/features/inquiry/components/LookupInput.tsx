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
      <div className="relative">
        <input
          type="text"
          placeholder={placeholder}
          value={displayValue || value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
        />
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-500 transition-colors"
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
