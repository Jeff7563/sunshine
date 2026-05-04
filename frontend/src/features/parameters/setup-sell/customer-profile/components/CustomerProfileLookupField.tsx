
// คอมโพเนนต์ lookup field แบบใช้ร่วมกันภายใน feature customer-profile
// หน้าที่: ครอบ LookupInput เพื่อรวม logic ที่ใช้ซ้ำ เช่น การแสดงค่า, การตั้งค่า modal และการส่ง props ของ field ที่ค้นหาได้
// ใช้งานใน: MainIdentitySection, PersonalDetailsSection และ CustomerAddressTab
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
        />
    </div>
);

export default CustomerProfileLookupField;