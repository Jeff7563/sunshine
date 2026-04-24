import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import { TbLogout, TbUserCircle, TbBell, TbMenu2 } from 'react-icons/tb';
import Navbar from './navbars/Navbar';
import { useLocalStorage } from '../hooks/useLocalStorage';

const MainLayout = () => {
  const { account, logout } = useAuth();
  const location = useLocation();
  const [, setMobileOpen] = useLocalStorage('sidebar-mobile-open', false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Navbar Section */}
      <Navbar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header - Simplified */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 h-16 shrink-0 z-30">
          <div className="h-full px-4 lg:px-8 flex items-center justify-between">
            {/* Mobile Toggle & Breadcrumbs/Page Title */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <TbMenu2 size={24} />
              </button>
              
              <div className="hidden sm:block">
                <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">
                  {location.pathname.split('/').filter(Boolean).pop() || 'Dashboard'}
                </h2>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 lg:gap-6">
              {/* Search or Quick Stats could go here */}
              
              {/* Notifications */}
              <button className="w-10 h-10 rounded-2xl hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-primary-500 transition-all relative group">
                <TbBell size={22} className="group-hover:rotate-12 transition-transform" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white ring-2 ring-red-500/20"></span>
              </button>

              <div className="h-6 w-[1px] bg-slate-200 mx-1 hidden md:block"></div>

              {/* User Identity */}
              <div className="flex items-center gap-3 pl-2 group cursor-pointer">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-black text-slate-900 leading-none">
                    {account?.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : 'Guest User'}
                  </p>
                  <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest mt-1">
                    {account?.acc_duty || 'System Admin'}
                  </p>
                </div>
                
                <div className="relative">
                  <div className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 group-hover:bg-primary-500 group-hover:text-white transition-all overflow-hidden shadow-inner">
                    <TbUserCircle size={24} />
                  </div>
                  
                  {/* Quick User Menu Dropdown */}
                  <div className="absolute right-0 top-full pt-3 hidden group-hover:block animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl py-2 min-w-[200px] overflow-hidden">
                      <div className="px-4 py-2 border-b border-slate-50 md:hidden">
                        <p className="text-sm font-bold text-slate-900">{account?.acc_fname}</p>
                        <p className="text-[10px] text-slate-500 uppercase">{account?.acc_duty}</p>
                      </div>
                      <button 
                        onClick={() => logout()}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <TbLogout size={18} />
                        ออกจากระบบ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 scroll-smooth p-4 lg:p-8">
          <div className="max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;