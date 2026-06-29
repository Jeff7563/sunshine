
import { LookupInput } from '@/components';
import type { LookupColumn  } from '@/components/forms/LookupModal';
<<<<<<< HEAD:frontend/src/features/parameters/setup-sell/customer-profile/components/CustomerProfileLookupField.tsx
import { getLookupDisplay } from '@/regionAPI/ctm/ctm_customers';
=======
import { getLookupDisplay } from '../../utils/customerProfileUtils';
>>>>>>> Topper:frontend/src/features/parameters/setup-sell/customer-profile/components/fields/CustomerProfileLookupField.tsx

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
    error?: string;
    /** lazy mode: ไม่แสดงข้อมูลจนกว่าจะกดค้นหา (ป้องกัน data overload) */
    lazy?: boolean;
    /** เลือกจากการคลิกแถวครั้งเดียวแล้วปิด modal ทันที */
    selectOnRowClick?: boolean;
    /** กรอกเองได้โดยไม่ต้องเปิด modal */
    allowManualInput?: boolean;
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
    error,
    lazy = false,
    selectOnRowClick = false,
    allowManualInput = false,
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
            allowManualInput={allowManualInput}
        />
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
);

export default CustomerProfileLookupField;