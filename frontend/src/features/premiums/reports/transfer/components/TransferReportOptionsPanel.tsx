import { TbFilter, TbUser } from 'react-icons/tb';
import { SectionTitle } from '@/components';
import {
    PRINTER_OPTIONS,
    REPORT_FORMAT_OPTIONS,
    SORT_BY_OPTIONS,
    type TransferReportFilter,
} from '@/regionAPI/pr/pageHooks/reports_transfer/constants';
import { SelectionCardGroup } from '../../stock-balance/components/SelectionCardGroup';

type TransferReportOptionsPanelProps = {
    filters: TransferReportFilter;
    onChange: (filters: TransferReportFilter) => void;
};

const TransferReportOptionsPanel = ({ filters, onChange }: TransferReportOptionsPanelProps) => {
    const set = (patch: Partial<TransferReportFilter>) => onChange({ ...filters, ...patch });

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <TbFilter size={18} className="text-primary-500" />
                <SectionTitle as="h3" className="text-[14px] font-bold text-gray-800">
                    ตัวกรองข้อมูล
                </SectionTitle>
            </div>

            <SelectionCardGroup
                label="รูปแบบ"
                name="reportFormat"
                value={filters.reportFormat}
                options={REPORT_FORMAT_OPTIONS}
                onChange={(reportFormat) => set({ reportFormat })}
            />

            <SelectionCardGroup
                label="เรียงลำดับตาม"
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

export default TransferReportOptionsPanel;
