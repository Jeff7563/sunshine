import { useState } from "react";
import { createPortal } from "react-dom";
import { Outlet } from "react-router-dom";
import {
  TbReceipt,
  TbFileReport,
  TbArrowsShuffle,
  TbSettings,
  TbMapPin,
} from "react-icons/tb";

import { ModalFrame } from "@/components/ui/Modal";
import SubNavbar, { SubNavbarItem } from "@/components/navigation/SubNavbar";
import CustomerProfilePage from "@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage";
import NamePrefixSetup from "@/features/parameters/setup-company/name-prefixes/pages/NamePrefixSetup";

const salesMenuItems: SubNavbarItem[] = [

  {
    id: "booking",
    label: "บันทึกการขาย",
    icon: TbReceipt,
    children: [
      {
        label: "ใบเสนอราคา",
        children: [
          { path: "/sales/quotation", label: "ใบเสนอราคา" },
          { path: "/sales/quotation/dashboard", label: "ประวัติใบเสนอราคา" },
        ],
      },
      {
        label: "เทิร์นรถ",
        children: [
          {
            label: "ประเมินราคารถ",
            children: [
              {
                path: "/sales/valuation-request",
                label: "บันทึกขอประเมินราคารถ",
              },
              { path: "/sales/valuation-record", label: "บันทึกประเมินราคารถ" },
            ],
          },
          {
            path: "/sales/valuation-request/history",
            label: "ประวัติประเมินราคารถ",
          },
        ],
      },
      {
        label: "การจอง",
        children: [
          { path: "/sales/booking", label: "บันทึกการจอง" },
          {
            path: "/sales/deposit-receipt",
            label: "บันทึกรับเงินมัดจำจากลูกหนี้",
          },
          {
            label: "คืนเงินมัดจำ",
            children: [
              { path: "/sales/booking-refund", label: "บันทึกคืนเงินมัดจำ" },
              {
                path: "/sales/booking-refund-approval",
                label: "อนุมัติคืนเงินมัดจำ",
              },
            ],
          },
        ],
      },
      {
        label: "ใบคำขอ",
        children: [
          {
            path: "/sales/installment/dashboard",
            label: "Dashboard อนุมัติใบคำขอ",
          },
          {
            label: "บันทึกใบคำขอสินเชื่อ",
            children: [
              {
                path: "/sales/installment/credit-request",
                label: "บันทึกใบคำขอสินเชื่อ",
              },
              {
                path: "/sales/installment/credit-approval",
                label: "บันทึกอนุมัติใบคำขอสินเชื่อ",
              },
            ],
          },
          {
            path: "/sales/installment/hire-purchase-request",
            label: "บันทึกการขายผ่อน/เช่าซื้อ",
          },
          {
            path: "/sales/installment/cash-request",
            label: "บันทึกใบคำขอขายสด",
          },
          {
            path: "/sales/installment/finance-request",
            label: "บันทึกใบคำขอขายไฟแนนซ์",
          },
        ],
      },
      {
        label: "บันทึกการขาย",
        children: [
          { path: "/sales/order/dashboard", label: "Dashboard บันทึกการขาย" },
          { path: "/sales/order", label: "บันทึกการขายสด" },
          { path: "/sales/finance", label: "บันทึกการขายไฟแนนซ์" },
          {
            label: "บันทึกการขายเช่าซื้อ",
            children: [
              {
                path: "/sales/installment/contract",
                label: "บันทึกการขายเช่าซื้อ",
              },
              {
                path: "/sales/edit-installment",
                label: "บันทึกแก้ไขสัญญาเช่าซื้อ",
              },
            ],
          },
          { path: "/sales/agents", label: "บันทึกการขายส่งเอเย่นต์" },
        ],
      },
      {
        label: "บันทึกประวัติลูกค้า",
        children: [
          { action: "open_setup_prefixes", label: "Setup คำนำหน้าชื่อ" },
          { action: "open_new_customer", label: "บันทึกประวัติลูกค้าใหม่" },
          { action: "open_edit_customer", label: "แก้ไขประวัติลูกค้า" },
        ],
      },
      {
        label: "บันทึกสรุปรายได้ประจำเดือนรายสัญญา",
        children: [{ path: "/sales/mrr", label: "บันทึกรายได้ประจำเดือน" }],
      },
      {
        label: "ย้ายข้อมูลออกจากระบบงาน",
        children: [
          {
            path: "/sales/sales-transfer/moved-system-data",
            label: "บันทึกย้ายข้อมูล",
          },
        ],
      },
    ],
  },

  {
    id: "query",
    label: "สอบถามข้อมูล",
    icon: TbReceipt,
    children: [
      { path: "/sales/installment/credit-inquiry", label: "สอบถามใบคำขอ" },
      {
        path: "/sales/valuation-request/history",
        label: "สอบถามประวัติประเมินราคารถ",
      },
      { path: "/sales/sales-inquiry/customer-history", label: "ประวัติลูกค้า" },
      {
        path: "/sales/sales-inquiry/guarantor-history",
        label: "ประวัติผู้ค้ำประกัน",
      },
      {
        path: "/sales/sales-inquiry/customer-group",
        label: "สอบถามกลุ่มลูกค้า",
      },
      {
        path: "/sales/sales-inquiry/canceled-contract",
        label: "สอบถามสัญญาที่ถูกยกเลิก",
      },
      {
        path: "/sales/sales-inquiry/moved-system-data",
        label: "ข้อมูลที่ย้ายออกจากระบบแล้ว",
      },
      { path: "/sales/calculate", label: "คำนวณค่างวดและราคาขาย" },
    ],
  },

  { id: "report", label: "รายงาน", icon: TbFileReport, path: "/sales/report" },

  {
    id: "activity",
    label: "รายการความเคลื่อนไหว",
    icon: TbArrowsShuffle,
    path: "/sales/transaction",
  },

  {
    id: "checker-site-visit",
    label: "ตรวจสอบพื้นที่",
    icon: TbMapPin,
    children: [
      {
        path: "/sales/checker-site-visit/pending-review",
        label: "คำขอรอตรวจสอบ",
      },

      {
        path: "/sales/checker-site-visit/my-tasks",
        label: "งานลงพื้นที่ของฉัน",
      },
    ],
  },

  {
    id: "tools",
    label: "เครื่องมืออื่น ๆ",
    icon: TbSettings,
    children: [
      {
        path: "/sales/tools/dawnpay",
        label: "สร้าง Dawnpay กรณียกเลิกใบเสร็จ",
      },
      {
        path: "/sales/tools/wholesale-cost-adjustment",
        label: "แก้ไขต้นทุนขายส่ง",
      },
      { path: "/sales/tools/efrate", label: "ปรับปรุง EFRATE" },
    ],
  },
];

const SalesLayout = () => {
  const [modalState, setModalState] = useState<
    "prefixes" | "new_customer" | "edit_customer" | null
  >(null);

  const handleAction = (action: string) => {
    if (action === "open_setup_prefixes") setModalState("prefixes");
    if (action === "open_new_customer") setModalState("new_customer");
    if (action === "open_edit_customer") setModalState("edit_customer");
  };

  return (
    <div className="space-y-6 relative">
      {/* Sales Top Navigation Bar */}
      <SubNavbar
        items={salesMenuItems}
        title="ระบบงานขาย"
        onAction={handleAction}
      />

      {/* Main Content Area */}
      <div className="relative z-0 min-w-0 sales-module-wrapper">
        <Outlet />
      </div>

      {/* --- Popups / Modals --- */}
      {modalState === "prefixes" &&
        createPortal(
          <ModalFrame
            title="Setup คำนำหน้าชื่อ"
            subtitle="จัดการข้อมูลคำนำหน้าชื่อลูกค้า"
            maxWidth="8xl"
            onClose={() => setModalState(null)}
          >
            <NamePrefixSetup />
          </ModalFrame>,
          document.body,
        )}

      {(modalState === "new_customer" || modalState === "edit_customer") &&
        createPortal(
          <ModalFrame
            title={
              modalState === "new_customer"
                ? "บันทึกโปรไฟล์ลูกค้าใหม่"
                : "แก้ไขประวัติลูกค้า"
            }
            subtitle="กรอกข้อมูลลูกค้า เมื่อบันทึกเสร็จแล้ว กดปิดเพื่อกลับหน้าเดิม"
            maxWidth="8xl"
            onClose={() => setModalState(null)}
          >
            <CustomerProfilePage />
          </ModalFrame>,
          document.body,
        )}
    </div>
  );
};

export default SalesLayout;
