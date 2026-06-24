import React from 'react';
import { LookupModal } from '../../../components';
import { TbPlus } from 'react-icons/tb';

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

export const BrandModal: React.FC<Omit<SelectionModalProps, 'items'>> = ({
    isOpen, onClose, onSelect
}) => (
    <LookupModal
        open={isOpen}
        onClose={onClose}
        title="เลือกยี่ห้อรถ"
        columns={[{ key: 'brand', label: 'ยี่ห้อรถ' }]}
        data={[
            { id: 1, brand: 'Honda' },
            { id: 2, brand: 'Yamaha' },
            { id: 3, brand: 'Vespa' },
            { id: 4, brand: 'GPX' },
        ]}
        onSelect={(row: any) => onSelect(row.brand)}
        selectOnRowClick
        headerActions={
            <button
                type="button"
                onClick={() => window.open('/premiums/setup/brands', '_blank')}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-primary-text text-xs font-bold rounded-xl hover:bg-primary-700 transition-all shadow-sm active:scale-95"
            >
                <TbPlus size={16} /> เพิ่มยี่ห้อใหม่
            </button>
        }
    />
);

export const MotorcycleTypeModal: React.FC<Omit<SelectionModalProps, 'items'>> = ({
    isOpen, onClose, onSelect
}) => (
    <LookupModal
        open={isOpen}
        onClose={onClose}
        title="เลือกประเภทรถ"
        columns={[{ key: 'type', label: 'ประเภทรถ' }]}
        data={[
            { id: 1, type: 'รถออโต้' },
            { id: 2, type: 'รถเกียร์' },
            { id: 3, type: 'รถไฟฟ้า' },
        ]}
        onSelect={(row: any) => onSelect(row.type)}
        selectOnRowClick
    />
);

export const PaymentTypeModal: React.FC<Omit<SelectionModalProps, 'items'>> = ({
    isOpen, onClose, onSelect
}) => (
    <LookupModal
        open={isOpen}
        onClose={onClose}
        title="เลือกเงื่อนไขการชำระเงิน"
        columns={[{ key: 'payment', label: 'เงื่อนไขการชำระเงิน' }]}
        data={[
            { id: 1, payment: 'เงินสด' },
            { id: 2, payment: 'เงินผ่อน' },
        ]}
        onSelect={(row: any) => onSelect(row.payment)}
        selectOnRowClick
    />
);
