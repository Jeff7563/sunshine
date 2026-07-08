import React from 'react';
import { createPortal } from 'react-dom';
import { TbCheck, TbX } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import type {
  SalesConfirmHeaderField,
  SalesConfirmSummaryItem,
  SalesConfirmTable,
} from '@/utils/alerts/salesConfirmAlert';

export type SalesOrderConfirmData = {
  title?: string;
  headerTitle?: string;
  headerFields: SalesConfirmHeaderField[];
  tables?: SalesConfirmTable[];
  summaryItems?: SalesConfirmSummaryItem[];
  note?: string;
};

interface SalesOrderConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  data: SalesOrderConfirmData;
  title?: string;
  description?: string;
}

const SalesOrderConfirmModal: React.FC<SalesOrderConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  data,
  title = 'ยืนยันบันทึกใบสั่งขาย',
  description = 'กรุณาตรวจสอบความถูกต้องของข้อมูลลูกค้าและการสั่งซื้อก่อนยืนยันบันทึก',
}) => {
  if (!isOpen) return null;

  const {
    headerTitle = 'ข้อมูลใบสั่งขาย',
    headerFields,
    tables = [],
    summaryItems = [],
    note = description,
  } = data ?? { headerFields: [] };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-50 w-full max-w-[850px] rounded-[24px] shadow-2xl flex flex-col overflow-hidden max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight m-0">{title}</h2>
            {description && (
              <p className="text-xs text-slate-500 mt-1 mb-0">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <TbX size={22} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
            <SectionTitle className="text-[15px] mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
              {headerTitle}
            </SectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-4">
              {headerFields.map((f, i) => (
                <div key={i} className={`flex flex-col ${f.fullWidth ? 'col-span-2 md:col-span-4' : ''}`}>
                  <BodyText as="span" className="text-slate-400 text-[11px] mb-1 leading-none">{f.label}</BodyText>
                  <BodyText as="span" className="font-bold text-[13px] whitespace-pre-wrap text-slate-700 leading-tight">{f.value}</BodyText>
                </div>
              ))}
            </div>
          </div>

          {tables.map((table, tIdx) => (
            <div key={tIdx} className="bg-white p-0 rounded-lg border border-slate-200 shadow-sm flex flex-col">
              <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-lg">
                <SectionTitle className="text-[14px] m-0 flex items-center gap-2">
                  {table.title}
                </SectionTitle>
                <BodyText as="span" className="text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px] font-semibold leading-none">
                  {table.data.length} รายการ
                </BodyText>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px] text-slate-700 whitespace-nowrap border-collapse">
                  <thead className="sticky top-0 bg-slate-100 z-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                    <tr className="text-slate-600 text-[11px]">
                      <th className="py-2 px-3 font-semibold text-center w-12">ลำดับ</th>
                      {table.columns.map((col, cIdx) => (
                        <th
                          key={cIdx}
                          className={`py-2 px-3 font-semibold ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                        >
                          {col.header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {table.data.length === 0 ? (
                      <tr>
                        <td colSpan={table.columns.length + 1} className="py-6 text-center text-slate-400 italic">ไม่มีข้อมูล</td>
                      </tr>
                    ) : (
                      table.data.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2 px-3 text-center text-slate-500">{rIdx + 1}</td>
                          {table.columns.map((col, cIdx) => {
                            const val = row[col.accessor] ?? '-';
                            return (
                              <td
                                key={cIdx}
                                className={`py-2 px-3 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                              >
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {summaryItems.length > 0 && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
              <BodyText className="text-[12px] text-slate-500 max-w-md leading-relaxed">
                <span className="font-medium text-slate-600">หมายเหตุ:</span> {note}
              </BodyText>
              <div className="w-full md:w-80 space-y-1">
                {summaryItems.map((item, idx) => (
                  <div key={idx} className={`flex justify-between ${item.isTotal ? 'pt-2 mt-1 border-t border-slate-200' : ''}`}>
                    <BodyText
                      as="span"
                      className={`text-[13px] font-medium text-slate-700 ${item.isTotal ? 'font-bold text-[15px]' : ''} ${item.colorClass || ''}`}
                    >
                      {item.label}
                    </BodyText>
                    <BodyText
                      as="span"
                      className={`${item.isTotal ? 'font-bold text-[17px]' : 'font-mono text-slate-800'} ${item.colorClass || ''}`}
                    >
                      {typeof item.value === 'number'
                        ? item.value.toLocaleString('th-TH', { minimumFractionDigits: 2 })
                        : item.value}
                    </BodyText>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 font-bold text-sm transition-all"
          >
            กลับไปแก้ไข
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-6 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm shadow-lg shadow-primary-500/30 transition-all active:scale-95 flex items-center gap-2"
          >
            <TbCheck size={18} />
            ข้อมูลถูกต้อง ยืนยัน
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default SalesOrderConfirmModal;
