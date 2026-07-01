import { TbFilter, TbUser } from 'react-icons/tb';
import { SectionTitle } from '@/components';
import {
    PRINTER_OPTIONS,
    REPORT_OPTION_CHOICES,
    type MovementReportFilter,
} from '@/regionAPI/pr/pageHooks/reports_movement/constants';
import { SelectionCardGroup } from '../../stock-balance/components/SelectionCardGroup';

type MovementReportOptionsPanelProps = {
    filters: MovementReportFilter;
    onChange: (filters: MovementReportFilter) => void;
};

const MovementReportOptionsPanel = ({ filters, onChange }: MovementReportOptionsPanelProps) => {
    const set = (patch: Partial<MovementReportFilter>) => onChange({ ...filters, ...patch });

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <TbFilter size={18} className="text-primary-500" />
                <SectionTitle as="h3" className="text-[14px] font-bold text-gray-800">
                    ตัวเลือก
                </SectionTitle>
            </div>

            <SelectionCardGroup
                label="Option"
                name="reportOption"
                value={filters.reportOption}
                options={REPORT_OPTION_CHOICES}
                onChange={(reportOption) => set({ reportOption })}
            />

            <SelectionCardGroup
                label="เครื่องพิมพ์"
                name="printerType"
                value={filters.printerType}
                options={PRINTER_OPTIONS}
                onChange={(printerType) => set({ printerType })}
            />

            <label
                className={`group flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                    filters.onlyMovementInMonth
                        ? 'border-primary-200 bg-primary-50 text-primary-800 shadow-sm'
                        : 'border-gray-200 bg-white text-slate-700 hover:border-primary-300'
                }`}
            >
                <span className="flex items-center gap-3">
                    <span
                        className={`h-7 w-1 rounded-full ${filters.onlyMovementInMonth ? 'bg-primary-500' : 'bg-transparent'}`}
                    />
                    <span>แสดงเฉพาะที่มีการเคลื่อนไหวในเดือน</span>
                </span>
                <input
                    type="checkbox"
                    checked={filters.onlyMovementInMonth}
                    onChange={(e) => set({ onlyMovementInMonth: e.target.checked })}
                    className="sr-only"
                />
            </label>

            <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center gap-2 text-gray-600">
                    <TbUser size={16} />
                    <span className="text-[11px] font-bold uppercase tracking-widest">
                        เจ้าหน้าที่ผู้ออกรายงาน
                    </span>
                </div>
                <p className="mt-1 text-[13px] font-bold text-gray-800">แอดมินระบบ</p>
            </div>
        </div>
    );
};

export default MovementReportOptionsPanel;
