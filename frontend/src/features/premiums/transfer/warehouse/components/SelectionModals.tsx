import React from 'react';
import { LookupModal } from '@/features/premiums/components';

interface SelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (item: any) => void;
    items: any[];
}

export const BranchSelectionModal: React.FC<SelectionModalProps> = ({
    isOpen, onClose, onSelect, items
}) => (
    <LookupModal
        open={isOpen}
        onClose={onClose}
        title="เลือกสาขา"
        columns={[
            { key: 'code', label: 'รหัสสาขา', width: '150px' },
            { key: 'name', label: 'ชื่อสาขา' }
        ]}
        data={items}
        onSelect={(row) => onSelect({ code: row.code, name: row.name })}
        selectOnRowClick
    />
);

export const StaffSelectionModal: React.FC<SelectionModalProps> = ({
    isOpen, onClose, onSelect, items
}) => (
    <LookupModal
        open={isOpen}
        onClose={onClose}
        title="เลือกพนักงาน"
        columns={[
            { key: 'code', label: 'รหัสพนักงาน', width: '150px' },
            { key: 'name', label: 'ชื่อพนักงาน' }
        ]}
        data={items}
        onSelect={(row) => onSelect({ code: row.code, name: row.name })}
        selectOnRowClick
    />
);

export const WarehouseSelectionModal: React.FC<SelectionModalProps & { title: string }> = ({
    isOpen, onClose, onSelect, items, title
}) => (
    <LookupModal
        open={isOpen}
        onClose={onClose}
        title={title}
        columns={[
            { key: 'code', label: 'รหัสคลัง', width: '120px' },
            { key: 'name', label: 'ชื่อคลังสินค้า' },
            { key: 'location', label: 'สถานที่ตั้ง' }
        ]}
        data={items}
        onSelect={(row) => onSelect({ code: row.code, name: row.name })}
        selectOnRowClick
    />
);
