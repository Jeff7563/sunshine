import React, { useState, useRef, useEffect, useMemo } from 'react';
import { BodyText } from '../data-display/Typography';
import { FaChevronDown, FaPlus, FaMagnifyingGlass } from 'react-icons/fa6';

export interface SelectOption {
  value: string | number;
  label: string;
}

interface InlineCreateSelectProps {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value: string | number | null | undefined;
  onChange: (value: string | number | null | undefined) => void;
  /** 
   * Callback เมื่อต้องการเพิ่มข้อมูลใหม่ 
   * ควรส่งคืนออบเจกต์ที่มี id (value) และ name (label) 
   */
  onCreate?: (name: string) => Promise<{ id: string | number; name: string }>;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
  /** ถ้าเป็น true จะไม่แสดงตัวเลือกเพิ่มข้อมูล */
  noCreate?: boolean;
}

/**
 * Combobox component ที่รองรับการค้นหาและเพิ่มข้อมูลใหม่ในตัว (Create-in-Place)
 * ออกแบบมาเพื่อลดการใช้ Modal ซ้อน Modal
 */
const InlineCreateSelect: React.FC<InlineCreateSelectProps> = ({
  label,
  placeholder = "เลือกหรือพิมพ์เพื่อค้นหา...",
  options,
  value,
  onChange,
  onCreate,
  required,
  error,
  disabled,
  className = '',
  noCreate = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // กรองตัวเลือกตามคำค้นหา
  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options;
    return options.filter(opt => 
      String(opt.label).toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [options, searchTerm]);

  // ตรวจสอบว่ามีข้อมูลที่ตรงกันเป๊ะๆ หรือยัง
  const exactMatch = useMemo(() => {
    return options.find(opt => String(opt.label).toLowerCase() === searchTerm.toLowerCase());
  }, [options, searchTerm]);

  const selectedOption = useMemo(() => {
    return options.find(opt => opt.value === value);
  }, [options, value]);

  const handleSelect = (val: string | number) => {
    onChange(val);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleCreate = async () => {
    if (!onCreate || !searchTerm || exactMatch || isCreating) return;
    
    setIsCreating(true);
    try {
      const newItem = await onCreate(searchTerm);
      // Step 4: Auto-Select
      onChange(newItem.id);
      setIsOpen(false);
      setSearchTerm('');
    } catch (error) {
      console.error("Failed to create item:", error);
    } finally {
      setIsCreating(false);
    }
  };

  // ปิด dropdown เมื่อคลิกนอกขอบเขต
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`flex flex-col gap-1.5 ${className}`} ref={containerRef}>
      {label && (
        <BodyText as="label" className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-0.5">
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </BodyText>
      )}
      
      <div className="relative">
        <div 
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`
            w-full h-[42px] px-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all
            ${isOpen ? 'border-primary-500 ring-2 ring-primary-500/10' : 'border-gray-200 hover:border-gray-300'}
            ${disabled ? 'bg-gray-50 cursor-not-allowed text-gray-400 border-gray-100' : 'bg-white'}
            ${error ? 'border-red-300 ring-2 ring-red-500/10' : ''}
          `}
        >
          <span className={`text-sm truncate ${!selectedOption ? 'text-gray-400' : 'text-gray-800'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <FaChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>

        {isOpen && (
          <div className="absolute z-[100] w-full mt-2 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="p-2 border-b border-gray-50 bg-gray-50/50">
              <div className="relative">
                <FaMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
                <input
                  autoFocus
                  type="text"
                  className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:border-primary-500 transition-all"
                  placeholder="ค้นหา..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchTerm && !exactMatch && !noCreate) {
                      e.preventDefault();
                      handleCreate();
                    }
                  }}
                />
              </div>
            </div>

            <div className="max-h-[240px] overflow-y-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => (
                  <div
                    key={opt.value}
                    onClick={() => handleSelect(opt.value)}
                    className={`
                      px-4 py-2.5 text-sm cursor-pointer transition-colors flex items-center justify-between
                      ${opt.value === value ? 'bg-primary-50 text-primary-600 font-bold' : 'text-gray-700 hover:bg-gray-50'}
                    `}
                  >
                    {opt.label}
                    {opt.value === value && <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />}
                  </div>
                ))
              ) : !searchTerm ? (
                <div className="px-4 py-8 text-center text-gray-400 text-sm italic">
                  ไม่มีข้อมูล
                </div>
              ) : null}

              {searchTerm && !exactMatch && onCreate && !noCreate && (
                <div
                  onClick={handleCreate}
                  className={`
                    px-4 py-3 text-sm cursor-pointer border-t border-gray-50 bg-primary-50/30 hover:bg-primary-50 transition-colors flex items-center gap-3 text-primary-600 font-semibold
                    ${isCreating ? 'opacity-50 pointer-events-none' : ''}
                  `}
                >
                  <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center shrink-0">
                    {isCreating ? (
                      <div className="w-3 h-3 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <FaPlus className="w-3 h-3" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-primary-500 font-medium">ไม่พบข้อมูล?</span>
                    <span>➕ เพิ่มข้อมูลใหม่: "{searchTerm}"</span>
                  </div>
                </div>
              )}
              
              {searchTerm && !exactMatch && (!onCreate || noCreate) && filteredOptions.length === 0 && (
                <div className="px-4 py-8 text-center text-gray-400 text-sm italic">
                  ไม่พบข้อมูลที่ค้นหา
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {error && (
        <BodyText as="span" className="text-[11px] font-medium text-red-500 px-0.5 mt-0.5">
          {error}
        </BodyText>
      )}
    </div>
  );
};

export default InlineCreateSelect;
