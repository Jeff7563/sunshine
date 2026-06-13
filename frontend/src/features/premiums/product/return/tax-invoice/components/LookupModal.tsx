import { SectionTitle } from '@/components';
import React, { useState } from 'react';
import { TbX, TbSearch } from 'react-icons/tb';

interface LookupModalProps {
  isOpen: boolean;
  title: string;
  columns: Array<{ key: string; label: string }>;
  data: Array<Record<string, any>>;
  onSelect: (item: Record<string, any>) => void;
  onClose: () => void;
}

export default function LookupModal({
  isOpen,
  title,
  columns,
  data,
  onSelect,
  onClose,
}: LookupModalProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = data.filter((item) =>
    columns.some((col) =>
      String(item[col.key]).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white">
          <SectionTitle className="text-xl font-bold text-slate-900">{title}</SectionTitle>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <TbX size={24} />
          </button>
        </div>

        {/* Search */}
        <div className="p-6 border-b border-slate-200 sticky top-16 bg-white">
          <div className="relative">
            <TbSearch className="absolute left-3 top-3 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="ค้นหา..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm font-normal focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-600 whitespace-nowrap"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((item, idx) => (
                  <tr
                    key={idx}
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className={`border-b border-slate-100 cursor-pointer transition-colors ${
                      idx % 2 === 0
                        ? 'bg-white hover:bg-blue-50'
                        : 'bg-slate-50 hover:bg-blue-100'
                    }`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="px-6 py-3 text-sm text-slate-700 font-semibold"
                      >
                        {item[col.key]}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-6 py-12 text-center text-slate-400"
                  >
                    ไม่พบข้อมูล
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
