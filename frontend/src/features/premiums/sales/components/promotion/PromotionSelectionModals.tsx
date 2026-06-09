import React from 'react';
import { LookupModal } from '../../../components';

interface SelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (item: any) => void;
    items: any[];
}

export const PromotionBranchModal: React.FC<SelectionModalProps> = ({
    isOpen, onClose, onSelect, items
}) => (
    <LookupModal
        open={isOpen}
        onClose={onClose}
        title="เลือกสาขาที่ร่วมรายการ"
        columns={[
            { key: 'branch_code', label: 'รหัสสาขา', width: '150px' },
            { key: 'branch_name', label: 'ชื่อสาขา' },
            { key: 'province', label: 'จังหวัด' }
        ]}
        data={items}
        onSelect={(row: any) => onSelect(row.branch_name)}
        selectOnRowClick
    />
);

export const CustomerGroupModal: React.FC<SelectionModalProps> = ({
    isOpen, onClose, onSelect, items
}) => (
    <LookupModal
        open={isOpen}
        onClose={onClose}
        title="เลือกกลุ่มลูกค้าเป้าหมาย"
        columns={[
            { key: 'groupCode', label: 'รหัสกลุ่ม', width: '150px' },
            { key: 'groupName', label: 'ชื่อกลุ่มลูกค้า' },
            { key: 'discount', label: 'ส่วนลดพื้นฐาน (%)', align: 'right' }
        ]}
        data={items}
        onSelect={(row: any) => onSelect(row.groupName)}
        selectOnRowClick
    />
);
