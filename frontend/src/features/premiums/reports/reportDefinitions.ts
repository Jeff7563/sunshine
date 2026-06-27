/**
 * ข้อมูลการกำหนดค่ารายงาน (Report Definitions)
 * สำหรับกำหนดรูปแบบและข้อมูลพื้นฐานของรายงานแต่ละประเภทในระบบพรีเมียม
 */
import type { IconType } from 'react-icons';
import {
    TbTruckDelivery,
    TbBox,
    TbExchange,
    TbHistory,
    TbFileInvoice,
    TbArrowBackUp,
    TbAdjustments,
    TbMoodEmpty,
    TbChartBar,
    TbGift,
} from 'react-icons/tb';

export type PremiumReportType =
    | 'general'
    | 'sales'
    | 'non-moving'
    | 'receive'
    | 'transfer'
    | 'stock-balance';

export type PremiumReportDefinition = {
    id: string;
    title: string;
    description: string;
    path: string;
    icon: IconType;
    color: string;
    type?: PremiumReportType;
};

export const premiumReportDefinitions: PremiumReportDefinition[] = [
    {
        id: 'receive',
        title: 'รายงานการรับสินค้า',
        description: 'ประวัติการรับสินค้าเข้าสต๊อก',
        icon: TbTruckDelivery,
        color: 'bg-blue-50 text-blue-600 border-blue-100',
        path: 'receive',
    },
    {
        id: 'stock-balance',
        title: 'รายงานสินค้าคงเหลือ',
        description: 'ยอดคงเหลือปัจจุบันแยกตามคลัง',
        icon: TbBox,
        color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
        path: 'stock-balance',
        type: 'stock-balance',
    },
    {
        id: 'movement',
        title: 'รายงานสต็อกการ์ด แบบค่าเฉลี่ย',
        description: 'ประวัติการ เข้า-ออก สินค้า (Stock Card แบบค่าเฉลี่ย)',
        icon: TbHistory,
        color: 'bg-primary-50 text-primary-600 border-primary-100',
        path: 'movement',
    },
    {
        id: 'transfer',
        title: 'รายงานการโอนย้าย',
        description: 'ประวัติการโอนสินค้าระหว่างคลัง/สาขา',
        icon: TbExchange,
        color: 'bg-amber-50 text-amber-600 border-amber-100',
        path: 'transfer',
        type: 'transfer',
    },
    {
        id: 'giveaway-trade',
        title: 'รายงานการค้าของแถม',
        description: 'ตรวจสอบรายการตัดค้างและประวัติการค้า',
        icon: TbFileInvoice,
        color: 'bg-cyan-50 text-cyan-600 border-cyan-100',
        path: 'giveaway-trade',
    },
    {
        id: 'giveaway-sales',
        title: 'รายงานการขายสินค้ารายตัว',
        description: 'รายงานยอดขายสินค้าแยกรายตัวตามเงื่อนไข',
        icon: TbGift,
        color: 'bg-primary-50 text-primary-600 border-primary-100',
        path: 'giveaway-sales',
        type: 'sales',
    },
    {
        id: 'return-exchange',
        title: 'รายงานการคืนสินค้าขายหน้าร้าน',
        description: 'ประวัติการคืนหรือเปลี่ยนสินค้า',
        icon: TbArrowBackUp,
        color: 'bg-rose-50 text-rose-600 border-rose-100',
        path: 'return-exchange',
    },
    {
        id: 'adjustment',
        title: 'รายงานการปรับปรุงยอดสินค้า',
        description: 'ประวัติการปรับสต๊อก เพิ่ม/ลด',
        icon: TbAdjustments,
        color: 'bg-slate-50 text-slate-600 border-slate-100',
        path: 'adjustment',
    },
    {
        id: 'non-moving',
        title: 'รายงานสินค้าไม่เคลื่อนไหว',
        description: 'สินค้าที่ไม่มีการเบิกจ่ายนาน',
        icon: TbMoodEmpty,
        color: 'bg-violet-50 text-violet-600 border-violet-100',
        path: 'non-moving',
        type: 'non-moving',
    },
    {
        id: 'promotion-performance',
        title: 'รายงานผลโปรโมชัน',
        description: 'วิเคราะห์ประสิทธิภาพโปรโมชัน',
        icon: TbChartBar,
        color: 'bg-primary-50 text-primary-600 border-primary-100',
        path: 'promotion-performance',
    },
];

export const findPremiumReportByPath = (path: string) =>
    premiumReportDefinitions.find((report) => report.path === path);