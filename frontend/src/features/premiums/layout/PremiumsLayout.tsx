/**
 * หน้า Layout หลักของระบบจัดการของแถม
 * ทำหน้าที่จัดการแถบนำทางด้านบน (Top Navigation) และเป็นโครงสร้างหลักสำหรับหน้าย่อยอื่นๆ ในฟีเจอร์ Premiums
 */


import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  TbGift,
  TbBox,
  TbPlus,
  TbSettings,
  TbClock,
  TbTruckDelivery,
  TbSearch,
} from 'react-icons/tb';

import SubNavbar, { SubNavbarItem } from '@/components/navigation/SubNavbar';
import ProductManagementPage from '@/features/premiums/product-management/pages/ProductManagementPage';
import { giftSetupMenuChildren } from '@/features/parameters/layout/giftSetupMenu';



const premiumMenuItems: SubNavbarItem[] = [
  {
    id: 'dashboard',
    label: 'สต๊อกสินค้า',
    icon: TbBox,
    path: '/premiums',
  },
  {
    id: 'quick-record',
    label: 'จัดการของแถม',
    icon: TbPlus,
    path: '/premiums/receive',
    children: [
      {
        label: 'ขายสินค้าหน้าร้าน',
        path: '#',
        children: [
          { path: '/premiums/withdrawal', label: 'ออกใบเบิกสินค้า' },
          { path: '/premiums/return-exchange', label: 'ใบรับคืนสินค้าจากหน้าร้าน' },
          { path: '/premiums/tax-invoice-stock-cut', label: 'ออกใบกำกับภาษี (ตัดสต็อก)' },
          { path: '/premiums/return', label: 'บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)' },
        ],
      },
      {
        label: 'รับเข้าสินค้าเข้าสต็อก',
        path: '#',
        children: [
          { path: '/premiums/receive', label: 'บันทึกรับสินค้าเข้าสต็อก' },
          { path: '/premiums/credit-note', label: 'บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้' },
        ],
      },
      { path: '/premiums/equipment-gift-withdrawal', label: 'บันทึกเบิกของแถม+อุปกรณ์' },
      { path: '/premiums/withdrawal-return', label: 'รับคืนสินค้าจากการเบิกอุปกรณ์+แถม' },
      { path: '/premiums/sales', label: 'ขายสินค้า/ของแถมหน้าร้าน' },
      {
        label: 'ขายสินค้าให้ศูนย์บริการ',
        path: '#',
        children: [
          { path: '/premiums/picking-slip', label: 'บันทึกใบจ่ายสินค้าเข้าศูนย์บริการ' },
          { path: '/premiums/service-return', label: 'บันทึกใบรับคืนสินค้าจากศูนย์บริการ' },
        ],
      },
      { path: '/premiums/return-vendor', label: 'ส่งคืนผู้จำหน่าย (Return Note)' },
      { path: '/premiums/quotation', label: 'บันทึกรายงานใบเสนอราคา' },
    ],
  },
  {
    id: 'transfer-mgmt',
    label: 'โอนย้าย',
    icon: TbTruckDelivery,
    path: '/premiums/warehouse-status',
    children: [
      { path: '/premiums/warehouse-status', label: 'สถานะคลังสินค้าทั้งหมด' },
      { path: '/premiums/transfer', label: 'โอนย้ายของแถมระหว่างคลัง' },
      { path: '/premiums/transfer-branch', label: 'บันทึกการโอนย้ายสินค้าต่างสาขา' },
      { path: '/premiums/transfer-receive', label: 'บันทึกรับการโอนย้ายสินค้าต่างสาขา' },
      { path: '/premiums/in-transit', label: 'รายการสินค้าระหว่างทาง' },
      { path: '/premiums?view=track-order', label: 'ติดตามใบสั่งซื้อ' },
    ],
  },
  {
    id: 'stock-mgmt-more',
    label: 'การจัดการสต็อก',
    icon: TbBox,
    path: '/premiums/product-management',
    children: [
      { path: '/premiums/product-management', label: 'จัดการข้อมูลสินค้า' },
      { path: '/premiums/backlog', label: 'บันทึกจ่ายค้างของแถม' },
      { path: '/premiums/depreciation', label: 'บันทึกค่าเสื่อมสภาพ' },
    ],
  },
  {
    id: 'product-adjustment',
    label: 'รายการปรับปรุงสินค้า',
    icon: TbBox,
    path: '/premiums/adjustment',
    children: [
      { path: '/premiums/adjustment', label: 'ปรับปรุงสต๊อก (Adjustment)' },
      { path: '/premiums/price-update', label: 'บันทึกการปรับปรุงสินค้า' },
      { path: '/premiums/new-sell-price', label: 'บันทึกราคาใหม่' },
      { path: '/premiums/stock-check-export', label: 'Export Data เช็คสต็อก' },
      { path: '/premiums/stock-count-variance', label: 'บันทึกผลต่างตรวจนับสต็อก' },
    ],
  },
  {
    id: 'promotions',
    label: 'โปรโมชันการขาย',
    icon: TbGift,
    path: '/premiums/promotions',
  },
  {
    id: 'inquiry',
    label: 'สอบถาม',
    icon: TbSearch,
    path: '/premiums/inquiry/product-movement',
    children: [
      { path: '/premiums/inquiry/product-movement', label: 'การเคลื่อนไหวสินค้า' },
      { path: '/premiums/inquiry/stock-in-transit', label: 'สินค้า Stock in transit' },
      { path: '/premiums/inquiry/stock-balance', label: 'สอบถามสินค้าคงเหลือ' },
      { path: '/premiums/inquiry/withdrawal-no-invoice', label: 'ใบเบิกที่ยังไม่ออกใบกำกับภาษี' },
    ],
  },
  {
    id: 'reports',
    label: 'รายงาน',
    icon: TbClock,
    path: '/premiums/reports',
    children: [
      { path: '/premiums/reports/receive', label: 'รายงานการรับสินค้า' },
      { path: '/premiums/reports/stock-balance', label: 'รายงานสินค้าคงเหลือ' },
      { path: '/premiums/reports/movement-summary', label: 'รายงานสรุปการเคลื่อนไหวสินค้า' },
      { path: '/premiums/reports/movement', label: 'รายงานสต็อกการ์ด แบบค่าเฉลี่ย' },
      { path: '/premiums/reports/non-moving', label: 'รายงานสินค้าที่ไม่เคลื่อนไหว' },
      { path: '/premiums/reports/transfer', label: 'รายงานการโอนย้าย' },
      { path: '/premiums/reports/giveaway-trade', label: 'รายงานการค้าของแถม' },
      { path: '/premiums/reports/giveaway-sales', label: 'รายงานการขายสินค้ารายตัว' },
      { path: '/premiums/reports/return-exchange', label: 'รายงานการคืนสินค้าขายหน้าร้าน' },
      { path: '/premiums/reports/adjustment', label: 'รายงานการปรับปรุงยอดสินค้า' },
      { path: '/premiums/reports/promotion-performance', label: 'รายงานผลโปรโมชัน' },
    ],
  },
  {
    id: 'setup',
    label: 'ตั้งค่าระบบ',
    icon: TbSettings,
    path: '/parameters/setup-gift/freebie-type',
    children: giftSetupMenuChildren,
  },
];

const PremiumsLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();


  // อ่าน query string เพื่อรองรับการแสดงมุมมองพิเศษ เช่น ?view=management
  const query = new URLSearchParams(location.search);
  const viewMode = query.get('view') || '';

  // ค้นหาเมนูและเมนูย่อยที่กำลังใช้งานอยู่ เพื่อนำมาแสดงในชื่อ
  let activeItem: SubNavbarItem | undefined;
  let activeChild: any | undefined;

  for (const item of premiumMenuItems) {
    if (item.path === location.pathname) {
      activeItem = item;
      break;
    }
    if (item.children) {
      for (const child of item.children) {
        if (child.path === location.pathname) {
          activeItem = item;
          activeChild = child;
          break;
        }
        if (child.children) {
          for (const subChild of child.children) {
            if (subChild.path === location.pathname) {
              activeItem = item;
              activeChild = subChild;
              break;
            }
          }
        }
        if (activeItem) break;
      }
    }
    if (activeItem) break;
  }

  const displayLabel = activeChild?.label || activeItem?.label || 'จัดการของแถม';

  return (
    <div className="space-y-4">
      <SubNavbar items={premiumMenuItems} title={displayLabel} />

      <div className="min-w-0 px-2 sm:px-0">
        {viewMode === 'management' ? (
          <div className="p-4 sm:p-6">
            <ProductManagementPage onBack={() => navigate('/premiums')} />
          </div>
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};

export default PremiumsLayout;