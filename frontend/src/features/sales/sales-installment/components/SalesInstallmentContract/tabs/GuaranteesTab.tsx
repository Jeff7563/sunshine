import { SectionLabel, tableActionBtn } from '../../../../components/SalesUI';
import { INST_INLINE_INPUT } from '../installmentFormStyles';
import { FaPlus } from 'react-icons/fa6';
import type {
  SalesInstallmentCollateral,
  SalesInstallmentGuarantor,
} from '@/regionAPI/sl/sl_sales_installment/type';

const thCls = 'bg-slate-50 px-2 py-2 text-left text-xs font-semibold text-slate-600 border-b border-slate-200';

type TableColumn = { key: string; placeholder?: string };

type TableRowProps = {
  row: { id: number } & Record<string, string | number>;
  idx: number;
  selected: boolean;
  onSelect: () => void;
  columns: TableColumn[];
  onChange: (id: number, key: string, value: string) => void;
};

const TableRow = ({ row, idx, selected, onSelect, columns, onChange }: TableRowProps) => {
  return (
    <tr
      onClick={onSelect}
      className={`
        group cursor-pointer transition-colors border-b border-gray-50 last:border-0
        ${selected ? 'bg-primary-50/50' : 'hover:bg-gray-50/50'}
      `}
    >
      <td className="px-2 py-1.5 text-center text-xs font-medium text-gray-500">
        {idx + 1}
      </td>
      {columns.map((col) => (
        <td key={col.key} className="px-2 py-1">
          <input
            type="text"
            value={String(row[col.key] ?? '')}
            onChange={(e) => onChange(Number(row.id), col.key, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder={col.placeholder}
            className={`${INST_INLINE_INPUT} ${selected ? 'focus:ring-1 focus:ring-primary-500/20' : ''}`}
          />
        </td>
      ))}
    </tr>
  );
};

type GuaranteesTabProps = {
  guarantors: SalesInstallmentGuarantor[];
  selectedG: number | null;
  updateGuarantor: (id: number, key: keyof SalesInstallmentGuarantor, value: string) => void;
  addGuarantor: () => void;
  removeGuarantor: (id: number) => void;
  setSelectedG: (id: number | null) => void;
  collaterals: SalesInstallmentCollateral[];
  selectedC: number | null;
  updateCollateral: (id: number, key: keyof SalesInstallmentCollateral, value: string) => void;
  addCollateral: () => void;
  removeCollateral: (id: number) => void;
  setSelectedC: (id: number | null) => void;
};

export const GuaranteesTab = ({
  guarantors,
  selectedG,
  updateGuarantor,
  addGuarantor,
  removeGuarantor,
  setSelectedG,
  collaterals,
  selectedC,
  updateCollateral,
  addCollateral,
  removeCollateral,
  setSelectedC,
}: GuaranteesTabProps) => {
  return (
    <div className="pb-6 mb-6 border-b border-gray-200 space-y-4">
      <div className="space-y-4">
        <div>
          <SectionLabel>ผู้ค้าประกัน</SectionLabel>
          <div className="flex gap-4">
            <div className="flex-1 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                    <th className={thCls} style={{ width: 140 }}><span className="text-red-400">*</span> รหัสผู้ค้า</th>
                    <th className={thCls}>ชื่อผู้ค้า</th>
                    <th className={thCls} style={{ width: 150 }}><span className="text-red-400">*</span> ความสัมพันธ์</th>
                  </tr>
                </thead>
                <tbody>
                  {guarantors.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-sm text-gray-300">
                        ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่ม</span> เพื่อเพิ่มผู้ค้าประกัน
                      </td>
                    </tr>
                  ) : (
                    guarantors.map((g, idx) => (
                      <TableRow
                        key={g.id}
                        row={g as unknown as { id: number } & Record<string, string | number>}
                        idx={idx}
                        selected={selectedG === g.id}
                        onSelect={() => setSelectedG(g.id)}
                        columns={[
                          { key: 'code', placeholder: 'รหัส' },
                          { key: 'name', placeholder: 'ชื่อ-นามสกุล' },
                          { key: 'relation', placeholder: 'ความสัมพันธ์' },
                        ]}
                        onChange={(id, key, val) =>
                          updateGuarantor(id, key as keyof SalesInstallmentGuarantor, val)
                        }
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button type="button" onClick={addGuarantor} className={tableActionBtn}><FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม</button>
              <button
                type="button"
                onClick={() => {
                  if (selectedG !== null) removeGuarantor(selectedG);
                }}
                disabled={selectedG === null}
                className={tableActionBtn}
              >
                − ลบ
              </button>
              <button type="button" className={tableActionBtn}>ที่อยู่ผู้ค้า</button>
              <button type="button" className={tableActionBtn}>บันทึก</button>
            </div>
          </div>
        </div>

        <div>
          <SectionLabel>หลักทรัพย์</SectionLabel>
          <div className="flex gap-4">
            <div className="flex-1 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                    <th className={thCls} style={{ width: 140 }}><span className="text-red-400">*</span> รหัสหลักทรัพย์</th>
                    <th className={thCls}>รายละเอียด</th>
                    <th className={thCls} style={{ width: 150 }}><span className="text-red-400">*</span> หมายเหตุ</th>
                  </tr>
                </thead>
                <tbody>
                  {collaterals.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-sm text-gray-300">
                        ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่ม</span> เพื่อเพิ่มหลักทรัพย์
                      </td>
                    </tr>
                  ) : (
                    collaterals.map((c, idx) => (
                      <TableRow
                        key={c.id}
                        row={c as unknown as { id: number } & Record<string, string | number>}
                        idx={idx}
                        selected={selectedC === c.id}
                        onSelect={() => setSelectedC(c.id)}
                        columns={[
                          { key: 'code', placeholder: 'รหัส' },
                          { key: 'detail', placeholder: 'รายละเอียด' },
                          { key: 'note', placeholder: 'หมายเหตุ' },
                        ]}
                        onChange={(id, key, val) =>
                          updateCollateral(id, key as keyof SalesInstallmentCollateral, val)
                        }
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button type="button" onClick={addCollateral} className={tableActionBtn}><FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม</button>
              <button
                type="button"
                onClick={() => {
                  if (selectedC !== null) removeCollateral(selectedC);
                }}
                disabled={selectedC === null}
                className={tableActionBtn}
              >
                − ลบ
              </button>
              <button type="button" className={tableActionBtn}>รายละเอียด</button>
              <button type="button" className={tableActionBtn}>บันทึก</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
