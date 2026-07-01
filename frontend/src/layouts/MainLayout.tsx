import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";
import RoutePermissionGuard from "../features/auth/components/RoutePermissionGuard";
import ScrollToTopOnNavigate from "@/components/routing/ScrollToTopOnNavigate";
import Sidebar from "./navbars/Sidebar";
import Footer from "./footers/Footer";

const MainLayout = () => {
  const { account, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex flex-col min-h-screen font-sans text-slate-900 bg-white">
      {/* Sidebar Component */}
      <div className="print:hidden z-[200]">
        <Sidebar account={account} handleLogout={handleLogout} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full flex flex-col min-w-0 transition-all duration-300 ease-in-out pl-0 lg:pl-[72px]">
        <ScrollToTopOnNavigate />
        <main className="w-full flex-1 flex flex-col bg-white pb-16 lg:pb-0">
          <div className="w-full max-w-[1680px] mx-auto flex-1 relative z-10 print:h-auto">
            <RoutePermissionGuard>
              <Outlet />
            </RoutePermissionGuard>
          </div>

          <div className="print:hidden hidden lg:block w-full shrink-0 relative z-0 mt-auto">
            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
