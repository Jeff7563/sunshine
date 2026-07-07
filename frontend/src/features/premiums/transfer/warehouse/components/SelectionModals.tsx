import React from 'react';
import { LookupModal } from '@/features/stock/components';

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
            { key: 'branch_code', label: 'รหัสสาขา', width: '150px' },
            { key: 'branch_name', label: 'ชื่อสาขา' }
        ]}
        data={items}
        onSelect={(row: any) => onSelect({ code: row.branch_code, name: row.branch_name })}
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
            { key: 'employee_code', label: 'รหัสพนักงาน', width: '150px' },
            { key: 'employee_name', label: 'ชื่อพนักงาน' }
        ]}
        data={items}
        onSelect={(row: any) => onSelect({ code: row.employee_code, name: row.employee_name })}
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
            { key: 'warehouse_code', label: 'รหัสคลัง', width: '120px' },
            { key: 'warehouse_name', label: 'ชื่อคลังสินค้า' },
            { key: 'location', label: 'สถานที่ตั้ง' }
        ]}
        data={items}
        onSelect={(row: any) => onSelect({ code: row.warehouse_code, name: row.warehouse_name })}
        selectOnRowClick
    />
);
