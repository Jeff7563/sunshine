//// Form Table Component
//// ใช้สำหรับแสดงตารางข้อมูลภายในฟอร์มหรือ section ของระบบ
//// รองรับ:
//// - dynamic columns
//// - custom render cell
//// - custom header actions
//// - empty state
//// - footer section
//// - responsive table layout
//// - custom alignment และ width ของ column
////
//// UI Style:
//// - McLaren Theme
//// - Dark Header Bar
//// - ตารางแบบ ERP
////
//// เหมาะสำหรับ:
//// - ตารางรายการสินค้า
//// - ตารางอุปกรณ์
//// - ตารางข้อมูลในฟอร์ม
//// - Detail List / Sub Table

import React from "react";
import { IconType } from "react-icons";

export interface ColumnDefinition<T> {
  header: React.ReactNode;
  key?: keyof T | string;
  render?: (item: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  align?: "left" | "center" | "right";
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
}

const FormTable = <T extends any>({
  title,
  icon: Icon,
  headerRight,
  columns,
  data,
  emptyContent,
  footer,
}: FormTableProps<T>) => {
  return (
    <section className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-xl shadow-gray-200/40 transition-all flex flex-col">
      {/* Header Bar */}
      <div className="bg-[#0A0A0A] border-b-2 border-orange-500 px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Icon + Title */}
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-white/10 rounded-xl border border-white/10 shadow-inner text-orange-400">
            <Icon size={24} />
          </div>
          <h3 className="text-xl font-semibold text-white tracking-tight">
            {title}
          </h3>
        </div>

        {/* Right: Custom Chips / Actions */}
        {headerRight && (
          <div className="flex items-center gap-4">{headerRight}</div>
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
                        ${col.headerClassName || ""}
                        ${col.align === "center" ? "text-center" : col.align === "right" ? "text-right" : ""}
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
                    className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50 transition-colors cursor-default"
                  >
                    {columns.map((col, colIdx) => (
                      <td
                        key={colIdx}
                        className={`
                          px-4 py-5 text-sm text-gray-700
                          border-r border-gray-100 last:border-r-0
                          ${col.className || ""}
                          ${col.align === "center" ? "text-center" : col.align === "right" ? "text-right" : ""}
                        `}
                      >
                        {col.render
                          ? col.render(item, rowIdx)
                          : col.key
                            ? (item as any)[col.key]
                            : null}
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
        <div className="border-t border-gray-100 bg-gray-50/40">{footer}</div>
      )}
    </section>
  );
};

export default FormTable;
