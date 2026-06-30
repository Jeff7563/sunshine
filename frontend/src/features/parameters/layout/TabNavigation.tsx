import { Outlet, useLocation } from "react-router-dom";

import SubNavbar from "@/components/navigation/SubNavbar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useDbMenu } from "@/features/auth/hooks/useDbMenu";

const TabNavigation = () => {
  const { hasPermission, isAdmin } = useAuth();
  const location = useLocation();
  const admin = isAdmin();

  // เมนูจาก db (root = Parameters) — ไม่มี hardcode
  const menuItems = useDbMenu(
    (m) => m.code === "PARAMETERS" || m.path === "/parameters" || m.name === "Parameters",
  );

  // กั้นการเข้าหน้า: ถ้าไม่ใช่ admin และไม่มีสิทธิ์ view ของ path ปัจจุบัน → ไม่ให้เข้า
  const canViewCurrent = admin || hasPermission(location.pathname, "view");

  return (
    <div className="space-y-6 relative">
      <SubNavbar items={menuItems} title="จัดการพารามิเตอร์" />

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
