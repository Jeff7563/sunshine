import { Outlet, useLocation } from "react-router-dom";
import {
  TbBox,
  TbBuildingFactory2,
  TbPackage,
  TbMapPin,
  TbPalette,
  TbFileText,
} from "react-icons/tb";

import SubNavbar, { SubNavbarItem, SubNavbarChild } from "@/components/navigation/SubNavbar";
import { giftSetupMenuItem } from "./giftSetupMenu";
import { useAuth } from "@/features/auth/hooks/useAuth";



const parametersMenuItems: SubNavbarItem[] = [
  {
    id: "product-setup",
    label: "Setup สินค้า",
    icon: TbBox,
    children: [
      { path: "/parameters/setup-product/pages/ProductSetupWizard", label: 'ประกอบสินค้า' },
      {
        label: "ข้อมูลหลัก",
        children: [
          { path: "/parameters/setup-product/product-type", label: "ประเภทสินค้า" },
          { path: "/parameters/setup-product/pd_product_type_vehicle", label: "กลุ่มประเภทสินค้ารถ" },
          { path: "/parameters/setup-product/brand", label: "ยี่ห้อสินค้า" },
          { path: "/parameters/setup-product/model", label: "รุ่นสินค้าหลัก" },
          { path: "/parameters/setup-product/sub-model", label: "รุ่นสินค้าย่อย" },
        ],
      },
      {
        label: "คุณลักษณะ",
        children: [
          { path: "/parameters/setup-product/style", label: "แบบสินค้า" },
          { path: "/parameters/setup-product/color", label: "สี" },
          { path: "/parameters/setup-product/size", label: "ขนาด" },
          { path: "/parameters/setup-product/conditions", label: "สภาพสินค้า" },
          { path: "/parameters/setup-product/grades", label: "เกรดสินค้า" },
          {
            path: "/parameters/setup-product/segment",
            label: "ผลิตถภัณฑ์โครงสร้าง",
          },
          {
            path: "/parameters/setup-product/vehicle-source",
            label: "แหล่งที่มาของรถ",
          },
        ],
      },
      {
        label: "ราคา",
        children: [
          { path: "/parameters/setup-product/price", label: "ราคามาตรฐาน" },
          {
            path: "/parameters/setup-product/standard-price-change",
            label: "การเปลี่ยนราคามาตรฐาน",
          },
          
        ],
      },
    ],
  },
  {
    id: "company-setup",
    label: "Setup บริษัท",
    icon: TbBuildingFactory2,
    children: [
      {
        path: "/parameters/setup-company/company-prefix",
        label: "คำนำหน้าบริษัท",
      },
      {
        path: "/parameters/setup-company/setup-company-profile",
        label: "ข้อมูลบริษัท",
      },
      {
        path: "/parameters/setup-company/insurance-companies",
        label: "บริษัทประกันภัย",
      },
      {
        path: "/parameters/setup-company/insurance-types",
        label: "ประเภทประกันภัย",
      },
      {
        path: "/parameters/setup-company/finance-companies",
        label: "บริษัทไฟแนนซ์",
      },
      {
        path: "/parameters/setup-company/vendor-companies",
        label: "บริษัทเจ้าหนี้",
      },
      {
        path: "/parameters/setup-company/name-prefixes",
        label: "คำนำหน้าชื่อ",
      },
      
      {
        path: "/parameters/setup-company/customer-groups",
        label: "กลุ่มลูกค้า",
      },
      {
        path: "/parameters/setup-company/customer-grades",
        label: "เกรดลูกค้า",
      },
    ],
  },
  {
    id: "finance-setup",
    label: "Setup การเงิน",
    icon: TbPackage,
    children: [
      {
        path: "/parameters/setup-finance/payment-type",
        label: "ประเภทการชำระเงิน",
      },
      {
        path: "/parameters/setup-finance/payment-items",
        label: "ชำระเงินค่า",
      },
      { path: "/parameters/setup-finance/bank", label: "ธนาคาร" },
      { path: "/parameters/setup-finance/passbook", label: "สมุดบัญชีนำฝาก" },
      {
        path: "/parameters/setup-finance/returned-check-reasons",
        label: "รหัสการคืนเช็ค",
      },
      {
        path: "/parameters/setup-finance/cashier",
        label: "เครื่องเก็บเงิน แคชเชียร์",
      },
      {
        path: "/parameters/setup-finance/interest-rates",
        label: "ดอกเบี้ย"
      },
      {
        path: "/parameters/setup-finance/penalty-rates",
        label: "อัตราดอกเบี้ยปรับ"
      }
    ],
  },

  {
    id: "Organization-setup",
    label: "Setup องค์กร",
    icon: TbMapPin,
    children: [
      { path: "/parameters/setup-organization/branch", label: "สาขา" },
      { path: "/parameters/setup-organization/warehouse", label: "คลังสินค้า" },
      { path: "/parameters/setup-organization/warehouse-type", label: "ประเภทคลัง" },
    ],
  },
  {
    id: "account-setup",
    label: "Setup Scoring",
    icon: TbPackage,
    children: [
      {
        path: "/parameters/setup-scoring/occupation-group",
        label: "กลุ่มอาชีพ",
      },
      { path: "/parameters/setup-scoring/careers", label: "อาชีพ" },
      
      {
        path: "/parameters/setup-scoring/income-ranges",
        label: "แฟ้มช่วงรายได้และคะแนน",
      },
      {
        path: "/parameters/setup-scoring/age-ranges",
        label: "แฟ้มช่วงอายุและคะแนน",
      },
      {
        path: "/parameters/setup-scoring/marital-statuses",
        label: "สถานภาพสมรสและคะแนน",
      },
      {
        path: "/parameters/setup-scoring/collaterals",
        label: "หลักทรัพย์และคะแนน",
      },
      {
        path: "/parameters/setup-scoring/activities",
        label: "กิจกรรมและคะแนน",
      },
      {
        path: "/parameters/setup-scoring/residential-types",
        label: "ลักษณะที่อยู่อาศัย",
      },
    ],
  },
  {
    id: "sell-setup",
    label: "Setup ขาย",
    icon: TbPackage,
    children: [
      {
        path: "/parameters/setup-sell/customer-profile",
        label: "ข้อมูลลูกค้า",
      },
      { path: "/parameters/setup-sell/nationality", label: "สัญชาติ" },
      {
        path: "/parameters/setup-sell/residential-types",
        label: "ลักษณะที่อยู่อาศัย",
      },
      {
        path: "/parameters/setup-sell/identification-cards",
        label: "บัตรประจำตัว",
      },
      { path: "/parameters/setup-sell/campaigns", label: "แคมเปญ" },
      { path: "/parameters/setup-sell/contract-statuses", label: "สถานะสัญญา" },
      { path: "/parameters/setup-sell/collection-zones", label: "โซนตามหนี้" },
      {
        path: "/parameters/setup-sell/setup-other-work",
        label: "งานนอก + ของแถมอื่น ๆ",
      },
      {
        path: "/parameters/setup-sell/setup-expense-entries",
        label: "ค่าใช้จ่าย",
      },
      {
        path: "/parameters/setup-sell/setup-document-attachments",
        label: "เอกสารแนบ",
      },
      {
        path: "/parameters/setup-sell/setup-commission",
        label: "ค่าคอมมิชชัน",
      },
      { path: "/parameters/setup-sell/setup-down-payment", label: "เงินดาวน์" },
      {
        path: "/parameters/setup-sell/setup-sales-types",
        label: "ประเภทการขาย",
      },
    ],
  },
  {
    id: "system-setup",
    label: "Setup ระบบ",
    icon: TbPackage,
    children: [
      { path: "/parameters/setup-system/setup-unit", label: "หน่วยนับ" },
      {
        path: "/parameters/setup-system/setup-vat",
        label: "ภาษีมูลค่าเพิ่ม (VAT)",
      },
      {
        path: "/parameters/setup-system/setup-damaged-part",
        label: "ของเสื่อม/อาการชำรุด",
      },
      { path: "/parameters/setup-rejection-reasons", label: "เหตุผล" },
    ],
  },
  {
    id: "document-setup",
    label: "จัดการเอกสาร",
    icon: TbFileText,
    path: "/parameters/setup-document/prefix-doc-os",
  },
  giftSetupMenuItem,
  {
    id: "all-status-setup",
    label: "Setup สถานะต่าง ๆ",
    icon: TbPackage,
    children: [
      {
        path: "/parameters/setup-all-status/transfer-status",
        label: "สถานะการโอนย้าย",
      },
      { path: "/parameters/setup-product/status", label: "สถานะสินค้า" },
      {
        path: "/parameters/setup-all-status/document-status",
        label: "สถานะเอกสาร",
      },
      {
        path: "/parameters/setup-all-status/new-sales-status",
        label: "สถานะบันทึกการขายใหม่",
      },
      {
        path: "/parameters/setup-all-status/backorder-premium-status",
        label: "สถานะของแถมที่ค้างจ่าย",
      },
      {
        path: "/parameters/setup-all-status/master-promotion-status",
        label: "สถานะโปรโมชั่นหลัก",
      },
    ],
  },
  {
    id: "web-setup",
    label: "จัดการเว็บ",
    icon: TbPalette,
    children: [
      { path: "/parameters/setup-web", label: "จัดการเว็บ" },
    ],
  },
];

// กรอง children ตามสิทธิ์ view ของผู้ใช้ (recursive)
// - leaf (มี path) เก็บไว้เมื่อ canView(path) เป็น true
// - node ที่มี children เก็บเฉพาะเมื่อยังมีลูกเหลืออยู่
const filterChildrenByPermission = (
  children: SubNavbarChild[],
  canView: (path: string) => boolean,
): SubNavbarChild[] =>
  children
    .map((child) => {
      if (child.children?.length) {
        const kept = filterChildrenByPermission(child.children, canView);
        return kept.length ? { ...child, children: kept } : null;
      }
      if (child.path) {
        return canView(child.path) ? child : null;
      }
      return child;
    })
    .filter((c): c is SubNavbarChild => c !== null);

const TabNavigation = () => {
  const { hasPermission, isAdmin } = useAuth();
  const location = useLocation();
  const admin = isAdmin();

  // กั้นการเข้าหน้า: ถ้าไม่ใช่ admin และไม่มีสิทธิ์ view ของ path ปัจจุบัน → ไม่ให้เข้า
  const canViewCurrent = admin || hasPermission(location.pathname, "view");

  // admin เห็นทุกเมนู; ผู้ใช้ทั่วไปกรองตามสิทธิ์ view
  const visibleItems: SubNavbarItem[] = admin
    ? parametersMenuItems
    : parametersMenuItems
        .map((item) => {
          if (!item.children?.length) {
            return item.path && !hasPermission(item.path, "view") ? null : item;
          }
          const kept = filterChildrenByPermission(item.children, (p) =>
            hasPermission(p, "view"),
          );
          return kept.length ? { ...item, children: kept } : null;
        })
        .filter((i): i is SubNavbarItem => i !== null);

  return (
    <div className="space-y-6 relative">
      <SubNavbar items={visibleItems} title="จัดการพารามิเตอร์" />

      <div className="relative z-0 min-w-0">
        {canViewCurrent ? (
          <Outlet />
        ) : (
          <div className="flex items-center justify-center py-24">
            <div className="text-center space-y-2">
              <p className="text-2xl font-bold text-slate-800">ไม่มีสิทธิ์เข้าถึง</p>
              <p className="text-slate-500">คุณไม่มีสิทธิ์เข้าถึงเมนูนี้ กรุณาติดต่อผู้ดูแลระบบ</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TabNavigation;
