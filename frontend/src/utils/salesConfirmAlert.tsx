import Swal from 'sweetalert2';
import { createRoot } from 'react-dom/client';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';

export type SalesConfirmHeaderField = {
  label: string;
  value: string;
  fullWidth?: boolean;
};

export type SalesConfirmTableColumn = {
  header: string;
  accessor: string;
  align?: 'left' | 'center' | 'right';
};

export type SalesConfirmTable = {
  title: string;
  columns: SalesConfirmTableColumn[];
  data: any[];
};

export type SalesConfirmSummaryItem = {
  label: string;
  value: string | number;
  isTotal?: boolean;
  colorClass?: string;
};

export type SalesConfirmOptions = {
  title?: string;
  headerTitle?: string;
  headerFields: SalesConfirmHeaderField[];
  tables?: SalesConfirmTable[];
  summaryItems?: SalesConfirmSummaryItem[];
  confirmButtonText?: string;
  cancelButtonText?: string;
  note?: string;
};

export const showSalesConfirmAlert = async ({
  title = 'ตรวจสอบและยืนยันการบันทึกข้อมูล',
  headerTitle = 'ข้อมูลเอกสาร',
  headerFields,
  tables = [],
  summaryItems = [],
  confirmButtonText = 'ข้อมูลถูกต้อง ยืนยัน',
  cancelButtonText = 'กลับไปแก้ไข',
  note = 'กรุณาตรวจสอบความถูกต้องของข้อมูลก่อนยืนยันบันทึก'
}: SalesConfirmOptions) => {

  const container = document.createElement('div');
  const root = createRoot(container);

  root.render(
    <div className="text-left space-y-4 mt-2">
      {/* Header Card */}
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
      
      {/* Tables Section */}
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
                    <th key={cIdx} className={`py-2 px-3 font-semibold ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}>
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
                          <td key={cIdx} className={`py-2 px-3 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}>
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

      {/* Cost Summary Card */}
      {summaryItems.length > 0 && (
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
          <BodyText className="text-[12px] text-slate-500 max-w-md leading-relaxed">
            <span className="font-medium text-slate-600">หมายเหตุ:</span> {note}
          </BodyText>
          <div className="w-full md:w-80 space-y-1">
            {summaryItems.map((item, idx) => (
              <div key={idx} className={`flex justify-between ${item.isTotal ? 'pt-2 mt-1 border-t border-slate-200' : ''}`}>
                <BodyText as="span" className={`text-[13px] font-medium text-slate-700 ${item.isTotal ? 'font-bold text-[15px]' : ''} ${item.colorClass || ''}`}>
                  {item.label}
                </BodyText>
                <BodyText as="span" className={`${item.isTotal ? 'font-bold text-[17px]' : 'font-mono text-slate-800'} ${item.colorClass || ''}`}>
                  {typeof item.value === 'number' ? item.value.toLocaleString('th-TH', { minimumFractionDigits: 2 }) : item.value}
                </BodyText>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return new Promise<import('sweetalert2').SweetAlertResult>((resolve) => {
    Swal.fire({
      title,
      html: container,
      showCancelButton: true,
      confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      cancelButtonColor: '#64748b',
      confirmButtonText,
      cancelButtonText,
      customClass: {
        popup: 'rounded-[24px] border-none shadow-2xl font-sans !w-[850px] !max-w-[95vw] !pt-5',
        title: 'text-[18px] font-bold text-slate-800 tracking-tight !mt-0',
        htmlContainer: 'm-0',
        confirmButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
        cancelButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
        actions: 'mt-6',
      },
    }).then((result) => {
      setTimeout(() => root.unmount(), 300); // Unmount after animation
      resolve(result);
    });
  });
};
