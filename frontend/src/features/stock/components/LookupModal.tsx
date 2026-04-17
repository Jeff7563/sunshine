import { useState, useMemo, useRef, useEffect } from 'react';
import { FaMagnifyingGlass, FaXmark } from 'react-icons/fa6';

export interface LookupColumn {
  key: string;
  label: string;
  width?: string;
}

export interface LookupModalProps {
  open: boolean;
  title: string;
  columns: LookupColumn[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSelect: (row: any) => void;
  onClose: () => void;
  /** column key ที่จะ return กลับเป็น display text */
  displayKey?: string;
}

const LookupModal = ({ open, title, columns, data, onSelect, onClose, displayKey }: LookupModalProps) => {
  const [searchColumn, setSearchColumn] = useState(columns[0]?.key ?? '');
  const [searchText, setSearchText] = useState('');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setSearchText('');
      setSelectedIdx(null);
      setSearchColumn(columns[0]?.key ?? '');
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [open, columns]);

  const filtered = useMemo(() => {
    if (!searchText) return data;
    return data.filter((row) => {
      const val = String(row[searchColumn] ?? '').toLowerCase();
      return val.includes(searchText.toLowerCase());
    });
  }, [data, searchColumn, searchText]);

  const handleConfirm = () => {
    if (selectedIdx !== null && filtered[selectedIdx]) {
      onSelect(filtered[selectedIdx]);
    }
    onClose();
  };

  const handleRowDoubleClick = (idx: number) => {
    const row = filtered[idx];
    if (row) {
      onSelect(row);
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl mx-4 overflow-hidden animate-in fade-in zoom-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-primary-50 to-white">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all">
            <FaXmark className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-gray-500 whitespace-nowrap">ค้นหาตาม</label>
            <select
              value={searchColumn}
              onChange={(e) => setSearchColumn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white cursor-pointer focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none min-w-[140px]"
            >
              {columns.map((col) => (
                <option key={col.key} value={col.key}>{col.label}</option>
              ))}
            </select>
            <div className="relative flex-1">
              <input
                ref={searchRef}
                type="text"
                value={searchText}
                onChange={(e) => { setSearchText(e.target.value); setSelectedIdx(null); }}
                placeholder="พิมพ์คำค้นหา..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filtered.length === 1) {
                    onSelect(filtered[0]!);
                    onClose();
                  }
                }}
              />
              <FaMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="max-h-[320px] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider sticky top-0">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-3 font-bold" style={col.width ? { width: col.width } : undefined}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400">
                    ไม่พบข้อมูล
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr
                    key={idx}
                    onClick={() => setSelectedIdx(idx)}
                    onDoubleClick={() => handleRowDoubleClick(idx)}
                    className={`cursor-pointer transition-all ${
                      selectedIdx === idx
                        ? 'bg-primary-50 text-primary-700'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-2.5">
                        {String(row[col.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <p className="text-xs text-gray-400">
            {filtered.length} รายการ {selectedIdx !== null ? `(เลือกแถวที่ ${selectedIdx + 1})` : '— ดับเบิลคลิกเพื่อเลือก'}
          </p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirm}
              disabled={selectedIdx === null}
              className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ตกลง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LookupModal;
