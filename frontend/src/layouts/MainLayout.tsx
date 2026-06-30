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
    <div className="min-h-screen font-sans text-slate-900 bg-white">
      {/* Sidebar Component */}
      <div className="print:hidden z-[200]">
        <Sidebar account={account} handleLogout={handleLogout} />
      </div>

      {/* Main Content Area */}
      <div className="w-full min-w-0 transition-all duration-300 ease-in-out pl-0 lg:pl-[72px] min-h-screen flex flex-col">
        <main className="flex-1 w-full flex flex-col bg-white pb-16 lg:pb-0">
          
          {/* Page Content */}
          <div className="flex-1 w-full max-w-[1680px] mx-auto relative z-10 print:h-auto">
            <Outlet />
          </div>
          
          {/* Footer Component */}
          <div className="print:hidden hidden lg:block w-full shrink-0 relative z-0">
            <Footer />
          </div>

        </main>
      </div>
    </div>
  );
};

export default MainLayout;
