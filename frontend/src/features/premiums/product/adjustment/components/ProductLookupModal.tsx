import React from 'react';
import { LookupModal } from '@/components';

interface ProductLookupModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (product: { code: string; name: string; unit?: string; cost?: number }) => void;
}

export const ProductLookupModal: React.FC<ProductLookupModalProps> = ({
    isOpen,
    onClose,
    onSelect,
}) => (
    <LookupModal
        open={isOpen}
        title="เลือกสินค้า (Product)"
        columns={[
            { key: 'code', label: 'รหัสสินค้า', width: '25%' },
            { key: 'name', label: 'ชื่อสินค้า', width: '45%' },
            { key: 'location', label: 'หน่วยนับ / ข้อมูลเพิ่มเติม', width: '30%' },
        ]}
        data={[]}
        onSelect={row => {
            onSelect(row._original);
            onClose();
        }}
        onClose={onClose}
    />
);
