import { Outlet, useLocation } from 'react-router-dom';
import {
  TbExchange,
  TbPackage,
  TbFileReport,
  TbGridDots,
} from 'react-icons/tb';
import { FaMagnifyingGlass } from 'react-icons/fa6';

import { SubNavbar  } from '@/components';

import { SubNavbarItem } from '@/components/navigation/SubNavbar';

const stockMenuItems: SubNavbarItem[] = [
  { id: 'dashboard', label: 'แดชบอร์ด', icon: TbGridDots, path: '/stock/dashboard' },
  { 
    id: 'manage', 
    label: 'จัดการสต็อก', 
    icon: TbPackage, 
    children: [
      { 
        label: 'รับสินค้าเข้าสต็อก', 
        children: [
          { label: 'บันทึกรับรถเข้าสต็อก', path: '/stock/receive' },
          { label: 'ใบกำกับภาษีย้อนหลัง', path: '/stock/receive/tax-invoice' },
          { label: 'ประวัติรับเข้าสต็อก', path: '/stock/receive/history' }
        ]
      },
            { 
        label: 'บันทึกต้นทุนสินค้ารับ', 
        children: [
          { label: 'บันทึกต้นทุนสินค้ารับ', path: '/stock/cost' },
          { label: 'ประวัติต้นทุนสินค้ารับ', path: '/stock/cost/history' }
        ]
      },
      { 
        label: 'บันทึกต้นทุนค่าซ่อมรถ', 
        children: [
          { label: 'บันทึกต้นทุนซ่อมรถ', path: '/stock/repair' },
          { label: 'ประวัติรต้นทุนซ่อมรถ', path: '/stock/repair/history' },
          { label: 'สอบถามประวัติรถรายคัน', path: '#' }
        ]
      },
      { 
        label: 'เรียกเก็บรถเข้าสนญ', 
        children: [
          { label: 'เรียกเก็บรถเข้าสนญ', path: '/stock/recall' },
          { label: 'ประวัติการเรียกเก็บรถเข้าสนญ', path: '/stock/recall/history' }
        ]
      },
    ]
  },
  { 
    id: 'transfer', 
    label: 'การโอนย้ายสต็อก', 
    icon: TbExchange, 
    children: [
      { label: 'บันทึกการโอนย้ายรถออกจากสาขา', path: '/stock/transfer' },
      { label: 'บันทึกโอนย้ายสินค้าระหว่างคลัง', path: '/stock/transfer/warehouse' },
      { label: 'บันทึกรับเข้าสินค้าจากการโอนย้ายระหว่างสาขา', path: '/stock/transfer/receiving' },
      { label: 'อนุมัติโอนย้าย', path: '/stock/transfer/approval' },
      { label: 'สอบถามรายคัน', path: '/stock/transfer/inquiry' },
      { label: 'ประวัติการโอนย้าย', path: '/stock/transfer/history' }
    ]
  },
  { id: 'inquiry', label: 'สอบถามสต็อก', icon: FaMagnifyingGlass, path: '/stock/inquiry' },
  { 
    id: 'report', 
    label: 'รายงาน', 
    icon: TbFileReport, 
    children: [
      { label: 'ศูนย์รายงานสต็อก', path: '/stock/report' },
      {
        label: 'รายงานรับเข้า',
        children: [
          { label: 'รายงานสรุปการรับเข้า', path: '/stock/report/receive-summary' },
          { label: 'รายงานต้นทุนสินค้ารับ', path: '/stock/report/receive-cost' },
        ]
      },
      {
        label: 'รายงานโอนย้าย',
        children: [
          { label: 'รายงานตรวจสอบการโอน', path: '/stock/report/transfer-check' },
          { label: 'รายงานบัญชีโอนย้าย', path: '/stock/report/transfer-account' },
          { label: 'รายงานรับโอนสินค้า', path: '/stock/report/receive-transfer' },
          { label: 'รายงานโอนย้ายรายคัน', path: '/stock/report/transfer-chassis' },
          { label: 'รายงานโอนย้ายระหว่างคลัง', path: '/stock/report/transfer-warehouse' },
          { label: 'รายงานสินค้าระหว่างทาง', path: '/stock/report/in-transit' },
        ]
      },
      {
        label: 'รายงานคงคลัง',
        children: [
          { label: 'รายงานสินค้าคงเหลือ', path: '/stock/report/inventory' },
        ]
      },
      { label: 'รายงานยกเลิกเอกสาร', path: '/stock/report/cancel-log' },
    ]
  },
  { id: 'extras', label: 'เพิ่มเติม', icon: TbGridDots, path: '/stock/extras' },
];

const StockLayout = () => {
  const location = useLocation();

  const activeItem = stockMenuItems.find(item => {
    if (item.children) {
      return item.children.some(child => {
        if (child.path && location.pathname.startsWith(child.path)) return true;
        if (child.children) {
          return child.children.some(grandChild => grandChild.path && location.pathname.startsWith(grandChild.path));
        }
        return false;
      });
    }
    if (item.id === 'report') return location.pathname.startsWith('/stock/report') && !location.pathname.includes('cancel-log');
    if (item.id === 'extras') return location.pathname.startsWith('/stock/extras') || location.pathname.startsWith('/stock/vehicle-edit') || location.pathname.includes('cancel-log');
    return location.pathname === item.path;
  });

  return (
    <div className="space-y-6">
      {/* Stock Top Navigation Bar */}
      <SubNavbar
        items={stockMenuItems}
        activeId={activeItem?.id}
        title="ระบบจัดการสต็อก"
      />

      {/* Main Content Area */}
      <div className="min-w-0 relative z-[30]">
        <Outlet />
      </div>
    </div>
  );
};

export default StockLayout;
