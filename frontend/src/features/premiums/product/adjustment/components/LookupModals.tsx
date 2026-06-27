import React from 'react';
import { LookupModal } from '@/components';

export const BranchLookupModal: React.FC<{
    onClose: () => void;
    onSelect: (val: string) => void;
}> = ({ onClose, onSelect }) => (
    <LookupModal
        open
        title="เลือกสาขา (Branch)"
        columns={[
            { key: 'code', label: 'รหัสสาขา', width: '25%' },
            { key: 'name', label: 'ชื่อสาขา', width: '45%' },
            { key: 'location', label: 'จังหวัด / ข้อมูลเพิ่มเติม', width: '30%' },
        ]}
        data={[]}
        onSelect={row => {
            const b = row._original;
            onSelect(`${b.code} (${b.name})`);
        }}
        onClose={onClose}
    />
);

export const EmployeeLookupModal: React.FC<{
    onClose: () => void;
    onSelect: (val: string) => void;
}> = ({ onClose, onSelect }) => (
    <LookupModal
        open
        title="เลือกพนักงาน (Employee)"
        columns={[
            { key: 'code', label: 'รหัสพนักงาน', width: '25%' },
            { key: 'name', label: 'ชื่อ-นามสกุล', width: '45%' },
            { key: 'location', label: 'สาขา', width: '30%' },
        ]}
        data={[]}
        onSelect={row => {
            const e = row._original;
            onSelect(`${e.code} (${e.name})`);
        }}
        onClose={onClose}
    />
);
