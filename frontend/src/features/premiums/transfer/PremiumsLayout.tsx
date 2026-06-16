/**
 * หน้า Layout หลักของระบบจัดการของแถม
 * ทำหน้าที่จัดการแถบนำทางด้านบน (Top Navigation) และเป็นโครงสร้างหลักสำหรับหน้าย่อยอื่นๆ ในฟีเจอร์ Premiums
 */


import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  TbGift,
  TbClock,
  TbBox,
  TbPlus,
  TbSettings,
  TbBuildingWarehouse,
  TbShoppingCart,
  TbFileExport,
  TbTruckReturn,
  TbArrowsRightLeft,
  TbChevronDown,
  TbFileInvoice,
  TbFileDescription,
} from 'react-icons/tb';

import SubNavbar, { SubNavbarItem } from '@/components/navigation/SubNavbar';
import ProductManagementPage from '@/features/premiums/product-management/pages/ProductManagementPage';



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
        label: 'รับเข้าสินค้าเข้าสต็อก',
        path: '#',
        children: [
          { path: '/premiums/receive', label: 'บันทึกรับสินค้าเข้าสต็อก' },
          { path: '/premiums/credit-note', label: 'บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้' },
        ],
      },
      {
        label: 'ขายสินค้าหน้าร้าน',
        path: '#',
        children: [
          { path: '/premiums/withdrawal', label: 'เบิกสินค้า (Picking Slip)' },
          { path: '/premiums/return-exchange', label: 'ใบรับคืนสินค้าจากหน้าร้าน' },
          { path: '/premiums/tax-invoice-stock-cut', label: 'ออกใบกำกับภาษี (ตัดสต็อก)' },
          { path: '/premiums/return', label: 'บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)' },
        ],
      },
      { path: '/premiums/sales', label: 'ขายสินค้า/ของแถมหน้าร้าน', icon: TbShoppingCart },
      {
        label: 'ขายสินค้าให้ศูนย์บริการ',
        path: '#',
        children: [
          { path: '/premiums/picking-slip', label: 'บันทึกใบจ่ายสินค้าเข้าศูนย์บริการ' },
          { path: '/premiums/service-return', label: 'บันทึกใบรับคืนสินค้าจากศูนย์บริการ' },
        ],
      },
      { path: '/premiums/return-vendor', label: 'ส่งคืนผู้จำหน่าย (Return Note)', icon: TbTruckReturn },
      { path: '/premiums/quotation', label: 'บันทึกใบเสนอราคา', icon: TbFileDescription },
    ],
  },
  {
    id: 'stock-mgmt-more',
    label: 'การจัดการสต็อก',
    icon: TbBox,
    path: '/premiums/warehouse-status',
    children: [
      { path: '/premiums/warehouse-status', label: 'สถานะคลังสินค้าทั้งหมด' },
      { path: '/premiums/product-management', label: 'จัดการข้อมูลสินค้า' },
      { path: '/premiums/backlog', label: 'บันทึกจ่ายค้างของแถม' },
      { path: '/premiums/transfer', label: 'โอนย้ายของแถมระหว่างคลัง' },
      { path: '/premiums/depreciation', label: 'บันทึกค่าเสื่อมสภาพ' },
      { path: '/premiums/in-transit', label: 'รายการสินค้าระหว่างทาง' },
      { path: '/premiums/adjustment', label: 'ปรับปรุงสต๊อก (Adjustment)' },
      { path: '/premiums/price-update', label: 'บันทึกราคาขายใหม่' },
    ],
  },
  {
    id: 'promotions',
    label: 'โปรโมชันการขาย',
    icon: TbGift,
    path: '/premiums/promotions',
  },
  {
    id: 'reports',
    label: 'รายงาน',
    icon: TbClock,
    path: '/premiums/reports',
    children: [
      { path: '/premiums/reports/receive', label: 'รายงานรับเข้า' },
      { path: '/premiums/reports/stock-balance', label: 'รายงานสินค้าคงเหลือ' },
      { path: '/premiums/reports/movement', label: 'รายงานการเคลื่อนไหว' },
      { path: '/premiums/reports/transfer', label: 'รายงานการโอนย้าย' },
      { path: '/premiums/reports/giveaway-trade', label: 'รายงานการค้าของแถม' },
      { path: '/premiums/reports/giveaway-sales', label: 'รายงานขายแถม' },
      { path: '/premiums/reports/return-exchange', label: 'รายงานคืน/เปลี่ยน' },
      { path: '/premiums/reports/adjustment', label: 'รายงานการปรับปรุง' },
      { path: '/premiums/reports/non-moving', label: 'รายงานสินค้าที่ไม่เคลื่อนไหว' },
      { path: '/premiums/reports/promotion-performance', label: 'รายงานผลโปรโมชัน' },
    ],
  },
  {
    id: 'setup',
    label: 'ตั้งค่าระบบ',
    icon: TbSettings,
    path: '/premiums/setup/brands',
    children: [
      { path: '/premiums/setup/brands', label: 'Setup ยี่ห้อสินค้า' },
      { path: '/premiums/setup/product-groups', label: 'Setup กลุ่มสินค้า' },
      { path: '/premiums/setup/product-master', label: 'แฟ้มสินค้าหลัก' },
      { path: '/premiums/setup/product-branch', label: 'แฟ้มสินค้าเฉพาะสาขา' },
    ],
  },
];

const PremiumsLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // อ่าน query string เพื่อรองรับการแสดงมุมมองพิเศษ เช่น ?view=management
  const query = new URLSearchParams(location.search);
  const viewMode = query.get('view') || '';

  // ค้นหาเมนูและเมนูย่อยที่กำลังใช้งานอยู่ เพื่อนำมาแสดงในชื่อ
  const activeItem = premiumMenuItems.find((item) => item.children?.some((child) => location.pathname === child.path))
    || premiumMenuItems.find((item) => item.path === location.pathname && item.children)
    || premiumMenuItems.find((item) => item.path === location.pathname && !item.children);

  const activeChild = activeItem?.children?.find((child) => location.pathname === child.path);
  const displayLabel = activeChild?.label || activeItem?.label || 'จัดการของแถม';

  return (
    <div className="space-y-4">
      <SubNavbar items={premiumMenuItems} title={displayLabel} />

      <div className="min-w-0">
        {viewMode === 'management' ? (
          <div className="p-6">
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