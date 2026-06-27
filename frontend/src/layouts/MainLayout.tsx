import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";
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
    <div className="min-h-screen flex font-sans text-slate-900 bg-white">
      {/* Sidebar Component */}
      <div className="print:hidden z-[200]">
        <Sidebar account={account} handleLogout={handleLogout} />
      </div>

      {/* Main Content Area — desktop: pl-[72px] for sidebar, mobile: no left pad + pb-16 for bottom nav */}
      <div className="flex-1 flex flex-col w-full min-w-0 transition-all duration-300 ease-in-out pl-0 lg:pl-[72px]">
        <main className="flex-1 w-full bg-white overflow-x-hidden pb-16 lg:pb-0">
          <div className="min-h-[calc(100vh-10rem)] max-w-[1680px] mx-auto w-full relative print:min-h-0 print:h-auto">
            <Outlet />
          </div>
        </main>

        {/* Footer Component */}
        <div className="print:hidden hidden lg:block">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
