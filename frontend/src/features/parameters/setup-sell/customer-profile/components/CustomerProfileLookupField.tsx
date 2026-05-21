
import LookupInput from '../../../../../components/LookupInput';
import type { LookupColumn } from '../../../../../components/LookupModal';
import { getLookupDisplay } from '../utils/customerProfileUtils';

type LookupRecord = Record<string, unknown>;

interface CustomerProfileLookupFieldProps {
    label: string;
    placeholder: string;
    value: string;
    displayValue?: string;
    valueKey: string;
    labelKey: string;
    columns: LookupColumn[];
    data: LookupRecord[];
    title: string;
    onChange: (value: string) => void;
    onSelect: (item: LookupRecord) => void;
    /** lazy mode: ไม่แสดงข้อมูลจนกว่าจะกดค้นหา (ป้องกัน data overload) */
    lazy?: boolean;
    /** เลือกจากการคลิกแถวครั้งเดียวแล้วปิด modal ทันที */
    selectOnRowClick?: boolean;
}

const CustomerProfileLookupField = ({
    label,
    placeholder,
    value,
    displayValue,
    valueKey,
    labelKey,
    columns,
    data,
    title,
    onChange,
    onSelect,
    lazy = false,
    selectOnRowClick = false,
}: CustomerProfileLookupFieldProps) => (
    <div className="space-y-1.5">
        <LookupInput
            label={label}
            placeholder={placeholder}
            value={value}
            displayValue={displayValue ?? getLookupDisplay(value, data, valueKey, labelKey)}
            onChange={onChange}
            onSelect={onSelect}
            lookupColumns={columns}
            lookupData={data}
            lookupTitle={title}
            lazy={lazy}
            selectOnRowClick={selectOnRowClick}
        />
    </div>
);

export default CustomerProfileLookupField;