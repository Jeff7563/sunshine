import { useState, useMemo } from 'react';
import { getAllIconOptions, POPULAR_ICON_OPTIONS } from '../constants';

interface IconPickerProps {
  value: string;
  onChange: (value: string) => void;
}

export const IconPicker = ({ value, onChange }: IconPickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  // Load icons
  const allIcons = useMemo(() => getAllIconOptions(), []);
  const displayIcons = showAll ? allIcons : POPULAR_ICON_OPTIONS;

  const selectedOption = allIcons.find((opt) => opt.value === value);
  const SelectedIcon = selectedOption?.Icon;

  const filteredOptions = search
    ? displayIcons.filter((opt) =>
        opt.label.toLowerCase().includes(search.toLowerCase()) ||
        opt.value.toLowerCase().includes(search.toLowerCase())
      )
    : displayIcons;

  const handleSelect = (iconValue: string) => {
    onChange(iconValue);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div className="relative">
      {/* Selected Icon Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 flex items-center gap-2 bg-white hover:bg-gray-50 transition-colors"
      >
        {SelectedIcon && <SelectedIcon size={20} className="text-orange-500" />}
        <span className="flex-1 text-left text-sm">
          {selectedOption?.label || 'เลือก Icon'}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <div className="absolute z-20 mt-1 w-full bg-white border border-gray-300 shadow-lg max-h-96 overflow-hidden">
            {/* Search & Toggle */}
            <div className="p-2 border-b border-gray-200 space-y-2">
              <input
                type="text"
                placeholder="ค้นหา icon... (1500+ icons)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                onClick={(e) => e.stopPropagation()}
              />
              <button
                type="button"
                onClick={() => setShowAll(!showAll)}
                className="w-full px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
              >
                {showAll ? `✓ แสดงทั้งหมด (${allIcons.length})` : `แสดงยอดนิยม (${POPULAR_ICON_OPTIONS.length})`}
              </button>
            </div>

            {/* Icon Grid */}
            <div className="p-2 overflow-y-auto max-h-80">
              <div className="grid grid-cols-4 gap-2">
                {filteredOptions.map((opt) => {
                  const Icon = opt.Icon;
                  const isSelected = opt.value === value;

                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      className={`flex flex-col items-center gap-1 p-3 border transition-colors ${
                        isSelected
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:border-orange-300 hover:bg-gray-50'
                      }`}
                      title={opt.value}
                    >
                      <Icon
                        size={24}
                        className={isSelected ? 'text-orange-500' : 'text-gray-600'}
                      />
                      <span className="text-xs text-gray-600 text-center truncate w-full">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {filteredOptions.length === 0 && (
                <div className="py-8 text-center text-sm text-gray-500">
                  ไม่พบ icon
                </div>
              )}
              
              {filteredOptions.length > 0 && (
                <div className="mt-2 py-2 text-center text-xs text-gray-500 border-t border-gray-200">
                  แสดง {filteredOptions.length} icons
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
