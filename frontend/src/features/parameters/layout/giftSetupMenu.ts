import { TbGift } from 'react-icons/tb';
import type { SubNavbarChild, SubNavbarItem } from '@/components/navigation/SubNavbar';

export const giftSetupMenuChildren: SubNavbarChild[] = [
    { path: '/parameters/setup-gift/vehicle-gift-setup', label: 'รถ+ของแถม' },
    { path: '/parameters/setup-gift/freebie-type', label: 'ประเภทของแถม' },
    { path: '/parameters/setup-gift/freebie-group', label: 'กลุ่มของแถม' },
    { path: '/parameters/setup-gift/part-group', label: 'กลุ่มอะไหล่' },
    { path: '/parameters/setup-gift/gift-stock', label: 'สต็อกของแถม' },
    { path: '/parameters/setup-gift/accessory-type', label: 'ประเภทของตกแต่ง/อุปกรณ์' },
    {
        path: '/parameters/setup-gift/product-master-list',
        label: 'แฟ้มสินค้าหลัก',
    },
    {
        path: '/parameters/setup-gift/branch-product-master',
        label: 'แฟ้มสินค้าเฉพาะสาขาที่ระบุ',
    },
    {
        path: '/parameters/setup-gift/return-type',
        label: 'ประเภทการคืนของแถม',
    },
];

export const giftSetupMenuItem: SubNavbarItem = {
    id: 'gift-setup',
    label: 'Setup ของแถม',
    icon: TbGift,
    path: '/parameters/setup-gift/freebie-type',
    children: giftSetupMenuChildren,
};
