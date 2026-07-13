import { lazy, Suspense, useState } from "react";
import { createPortal } from "react-dom";
import { Outlet } from "react-router-dom";

import { ModalFrame } from "@/components/ui/Modal";
import SubNavbar from "@/components/navigation/SubNavbar";
import { useDbMenu } from "@/regionAPI/auth/useDbMenu";

const CustomerProfilePage = lazy(() => import("@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage"));
const NamePrefixSetup = lazy(() => import("@/features/parameters/setup-company/name-prefixes/pages/NamePrefixSetup"));

const modalLoadingFallback = <div style={{ padding: 24, textAlign: "center" }}>กำลังโหลด...</div>;

const SalesLayout = () => {
  const [modalState, setModalState] = useState<
    "prefixes" | "new_customer" | "edit_customer" | null
  >(null);

  // เมนูจาก db (root = sales)
  const menuItems = useDbMenu(
    (m) => m.code === "SALES" || m.path === "/sales" || m.name === "Sales",
  );

  const handleAction = (action: string) => {
    if (action === "open_setup_prefixes") setModalState("prefixes");
    if (action === "open_new_customer") setModalState("new_customer");
    if (action === "open_edit_customer") setModalState("edit_customer");
  };

  return (
    <div className="space-y-6 relative">
      {/* Sales Top Navigation Bar */}
      <SubNavbar
        items={menuItems}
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
            <Suspense fallback={modalLoadingFallback}>
              <NamePrefixSetup />
            </Suspense>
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
            <Suspense fallback={modalLoadingFallback}>
              <CustomerProfilePage />
            </Suspense>
          </ModalFrame>,
          document.body,
        )}
    </div>
  );
};

export default SalesLayout;
