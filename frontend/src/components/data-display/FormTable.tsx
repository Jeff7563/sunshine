import { SectionTitle } from './Typography';
import React from 'react';
import { IconType } from 'react-icons';

export interface ColumnDefinition<T> {
  header: React.ReactNode;
  key?: keyof T | string;
  render?: (item: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

export interface FormTableProps<T> {
  title: string;
  icon: IconType;
  headerRight?: React.ReactNode;
  columns: ColumnDefinition<T>[];
  data: T[];
  emptyContent?: React.ReactNode;
  footer?: React.ReactNode;
  rowClassName?: (item: T, index: number) => string;
  isWhiteHeader?: boolean;
}

const FormTable = <T extends any>({
  title,
  icon: Icon,
  headerRight,
  columns,
  data,
  emptyContent,
  footer,
  rowClassName,
  isWhiteHeader
}: FormTableProps<T>) => {
  return (
    <section className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-xl shadow-gray-200/40 transition-all flex flex-col">
      {/* Header Bar */}
      <div className={`${isWhiteHeader ? 'bg-white border-b border-gray-100 px-5 py-3' : 'bg-[#0A0A0A] border-b-2 border-primary-500 px-8 py-6'} flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        {/* Left: Icon + Title */}
        <div className={`flex items-center ${isWhiteHeader ? 'gap-3' : 'gap-4'}`}>
          <div className={`rounded-xl border shadow-inner flex items-center justify-center ${isWhiteHeader ? 'bg-primary-50 border-primary-100 text-primary-500 w-9 h-9' : 'bg-white/10 border-white/10 text-primary-400 p-2.5'}`}>
            <Icon size={isWhiteHeader ? 18 : 24} />
          </div>
          <SectionTitle as="h3" className={`font-semibold tracking-tight ${isWhiteHeader ? 'text-[15px] text-gray-900' : 'text-xl text-white'}`}>
            {title}
          </SectionTitle>
        </div>

        {/* Right: Custom Chips / Actions */}
        {headerRight && (
          <div className="flex items-center gap-4">
            {headerRight}
          </div>
        )}
      </div>

      {/* Table Content */}
      <div className="flex-1 min-w-0 flex flex-col relative">
        {data.length === 0 ? (
          emptyContent
        ) : (
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  {columns.map((col, idx) => (
                    <th
                      key={idx}
                      className={`
                        px-4 py-5 text-sm font-semibold text-gray-400 uppercase tracking-wide
                        border-r border-gray-100 last:border-r-0
                        ${col.headerClassName || ''}
                        ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''}
                      `}
                      style={{ width: col.width }}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.map((item, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className={`border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50 transition-colors cursor-default ${rowClassName ? rowClassName(item, rowIdx) : ''}`}
                  >
                    {columns.map((col, colIdx) => (
                      <td
                        key={colIdx}
                        className={`
                          px-4 py-5 text-sm text-gray-700
                          border-r border-gray-100 last:border-r-0
                          ${col.className || ''}
                          ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''}
                        `}
                      >
                        {col.render ? col.render(item, rowIdx) : col.key ? (item as any)[col.key] : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      {footer && (
        <div className="border-t border-gray-100 bg-gray-50/40">
          {footer}
        </div>
      )}
    </section>
  );
};

export default FormTable;
