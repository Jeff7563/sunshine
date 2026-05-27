// ไฟล์: numfield.tsx
// คำอธิบาย: ฟิลด์ตัวเลขที่สามารถแก้ไขได้ พร้อมการฟอร์แมต/อ่านค่าแบบ tabular
// - รองรับโหมดอ่านอย่างเดียว (readOnly) และการแก้ไขแบบเน้นตัวเลข

import { useState } from 'react';
import { inputCls, readOnlyCls } from './mrr_styles.ts';
import { fmt } from './mrr_utils.ts';

interface NumFieldProps {
    value: number;
    onChange?: (value: number) => void;
    readOnly?: boolean;
}

export function NumField({ value, onChange, readOnly = false }: Readonly<NumFieldProps>) {
    const [raw, setRaw] = useState('');
    const [editing, setEditing] = useState(false);

    if (readOnly) {
        return (
            <input
                readOnly
                className={readOnlyCls + ' text-right tabular-nums'}
                value={value === 0 ? '' : fmt(value)}
            />
        );
    }

    const getDisplayValue = () => {
        if (editing) return raw;
        return value === 0 ? '' : fmt(value);
    };

    return (
        <input
            className={inputCls + ' text-right tabular-nums'}
            value={getDisplayValue()}
            onFocus={() => { setEditing(true); setRaw(value === 0 ? '' : String(value)); }}
            onChange={e => setRaw(e.target.value)}
            onBlur={() => {
                setEditing(false);
                onChange?.(Number.parseFloat(raw.replace(/,/g, '')) || 0);
            }}
            placeholder="0.00"
        />
    );
}
