import { TbFilter, TbUser } from 'react-icons/tb';
import { SectionTitle } from '@/components';
import {
    COST_RIGHTS_NOTE,
    PRINTER_OPTIONS,
    SORT_BY_OPTIONS,
    type StockBalanceReportFilter,
} from '@/regionAPI/pr/pageHooks/reports_stock-balance/constants';
import { CheckboxCardGroup, SelectionCardGroup } from './SelectionCardGroup';

type StockBalanceReportOptionsPanelProps = {
    filters: StockBalanceReportFilter;
    onChange: (filters: StockBalanceReportFilter) => void;
};

const StockBalanceReportOptionsPanel = ({
    filters,
    onChange,
}: StockBalanceReportOptionsPanelProps) => {
    const set = (patch: Partial<StockBalanceReportFilter>) =>
        onChange({ ...filters, ...patch });

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <TbFilter size={18} className="text-primary-500" />
                <SectionTitle as="h3" className="text-[14px] font-bold text-gray-800">
                    ตัวกรองข้อมูล
                </SectionTitle>
            </div>

            <SelectionCardGroup
                label="เรียงลำดับข้อมูล"
                name="sortBy"
                value={filters.sortBy}
                options={SORT_BY_OPTIONS}
                onChange={(sortBy) => set({ sortBy })}
            />

            <SelectionCardGroup
                label="เครื่องพิมพ์"
                name="printerType"
                value={filters.printerType}
                options={PRINTER_OPTIONS}
                onChange={(printerType) => set({ printerType })}
            />

            <CheckboxCardGroup
                label="ตัวเลือกเพิ่มเติม"
                values={{
                    excludeOnhAlloZero: filters.excludeOnhAlloZero,
                    excludeConsumables: filters.excludeConsumables,
                    hideAccountingValue: filters.hideAccountingValue,
                }}
                options={[
                    { id: 'excludeOnhAlloZero', label: 'ยกเว้นรายการที่ Onh=0, Allo=0' },
                    { id: 'excludeConsumables', label: 'ไม่ต้องรายงานวัสดุสิ้นเปลือง' },
                    { id: 'hideAccountingValue', label: 'ไม่ต้องแสดงมูลค่าทางบัญชี' },
                ]}
                onChange={(patch) => set(patch)}
            />

            <p className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-center text-xs font-medium text-amber-700">
                {COST_RIGHTS_NOTE}
            </p>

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

export default StockBalanceReportOptionsPanel;
