import { Outlet } from "react-router-dom";
import {
  TbBox,
  TbBuildingFactory2,
  TbPackage,
  TbMapPin,
  TbGift,
  TbFileText,
  TbPalette,
} from "react-icons/tb";

import SubNavbar, { SubNavbarItem } from "@/components/navigation/SubNavbar";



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
          { path: "/parameters/setup-product/product-group", label: "กลุ่มสินค้า" },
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
            label: "ระบบเกียร์/ออโต้",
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

      {
        path: "/parameters/setup-organization/company-license",
        label: "บริษัทลิขสิทธิ์",
      },
    ],
  },
  {
    id: "account-setup",
    label: "Setup Scoring",
    icon: TbPackage,
    children: [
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
    label: "จักการเอกสาร",
    icon: TbFileText,
    children: [
      { path: "/parameters/setup-document/setup-document", label: "จัดการเอกสาร" },
      { path: "/parameters/setup-document/setup-number", label: "เลขที่เอกสาร" },
    ],
  },
  {
    id: "gift-setup",
    label: "Setup ของแถม",
    icon: TbGift,
    children: [
      
      {path: "/parameters/setup-gift/freebie-type", label: "ประเภทของแถม"},
      {path: "/parameters/setup-gift/freebie-group", label: "กลุ่มของแถม"},
      {path: "/parameters/setup-gift/part-group", label: "กลุ่มอะไหล่"},
      { path: "/parameters/setup-gift/gift-stock", label: "สต็อกของแถม" },
      {path: "/parameters/setup-gift/accessory-type", label: "ประเภทของตกแต่ง/อุปกรณ์"},
      {
        path: "/parameters/setup-gift/product-master-list",
        label: "แฟ้มสินค้าหลัก",
      },
      {
        path: "/parameters/setup-gift/branch-product-master",
        label: "แฟ้มสินค้าเฉพาะสาขาที่ระบุ",
      },
      {
        path: "/parameters/setup-gift/return-type",
        label: "ประเภทการคืนของแถม",
      },
    ],
  },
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

const TabNavigation = () => {
  return (
    <div className="space-y-6 relative">
      <SubNavbar items={parametersMenuItems} title="จัดการพารามิเตอร์" />

      <div className="relative z-0 min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default TabNavigation;
