import { TbArrowsSort } from 'react-icons/tb';
import { formatMoney } from '../constants';
import { TABLE_EMPTY, TABLE_TD, TABLE_TH } from './shared';
import type { UseEmailStatusReturn } from '../view/useEmailStatus';
import type { EmailStatusRow, EmailStatusSortMode } from '../types';

interface EmailStatusTableProps {
  state: UseEmailStatusReturn;
}

const SortTab = ({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border rounded-t-lg transition-colors ${
      active
        ? 'bg-slate-200 text-slate-800 border-slate-300 border-b-white -mb-px z-10'
        : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-150'
    }`}
  >
    <TbArrowsSort className="w-3.5 h-3.5" />
    {label}
  </button>
);

const SummaryCell = ({ value }: { value: string }) => (
  <span className="inline-block w-full min-w-[90px] px-3 py-1.5 text-sm font-bold rounded-lg tabular-nums text-right bg-violet-100 text-violet-800">
    {value}
  </span>
);

export const EmailStatusTable = ({ state }: EmailStatusTableProps) => {
  const { rows, summary, hasSearched, loading, sortMode, setSortMode } = state;

  const setSort = (mode: EmailStatusSortMode) => {
    setSortMode(mode);
  };

  return (
    <div className="p-6 pt-4">
      <div className="flex gap-1 mb-0 border-b border-slate-200">
        <SortTab label="วันที่" active={sortMode === 'date'} onClick={() => setSort('date')} />
        <SortTab label="รหัสเครื่อง" active={sortMode === 'machine'} onClick={() => setSort('machine')} />
      </div>

      <div className="overflow-x-auto rounded-b-lg border border-t-0 border-gray-200 shadow-sm">
        <table className="w-full text-sm text-left">
          <thead>
            <tr>
              <th className={TABLE_TH}>สาขา</th>
              <th className={`${TABLE_TH} text-center`}>เวลา</th>
              <th className={`${TABLE_TH} text-right`}>ยอดเงินที่นำฝาก</th>
              <th className={TABLE_TH}>บัญชี</th>
              <th className={TABLE_TH}>ผู้ส่ง</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={5} className={TABLE_EMPTY}>
                  กำลังโหลดข้อมูล...
                </td>
              </tr>
            ) : !hasSearched ? (
              <tr>
                <td colSpan={5} className={TABLE_EMPTY}>
                  กรุณากรอกเงื่อนไขแล้วกดค้นหา
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className={TABLE_EMPTY}>
                  ไม่พบข้อมูล
                </td>
              </tr>
            ) : (
              rows.map((row: EmailStatusRow) => (
                <tr key={row.id} className="hover:bg-gray-50/80">
                  <td className={TABLE_TD}>{row.branch}</td>
                  <td className={`${TABLE_TD} text-center tabular-nums`}>{row.time}</td>
                  <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.deposit_amount)}</td>
                  <td className={`${TABLE_TD} font-mono`}>{row.account}</td>
                  <td className={TABLE_TD}>{row.sender}</td>
                </tr>
              ))
            )}
          </tbody>
          {summary && rows.length > 0 ? (
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200">
                <td className={`${TABLE_TD} font-bold text-slate-700`}>รวม</td>
                <td className={`${TABLE_TD} text-center`}>
                  <SummaryCell value={`${summary.record_count} รายการ`} />
                </td>
                <td className={`${TABLE_TD} text-right`}>
                  <SummaryCell value={formatMoney(summary.deposit_amount)} />
                </td>
                <td className={TABLE_TD} colSpan={2} />
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
};
