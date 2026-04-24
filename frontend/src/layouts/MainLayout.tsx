import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import { TbBell, TbMenu2, TbSearch } from 'react-icons/tb';
import Navbar from './navbars/Navbar';
import { useLocalStorage } from '../hooks/useLocalStorage';

const MainLayout = () => {
  const { account } = useAuth();
  const location = useLocation();
  const [, setMobileOpen] = useLocalStorage('navbar-mobile-open', false);

  // Get current page name from path
  const pageTitle = location.pathname.split('/').filter(Boolean).pop() || 'Dashboard';

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden font-sans">
      {/* Navbar - Fixed on the left */}
      <Navbar />

      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Simplified Glassmorphism Header */}
        <header className="h-20 flex items-center justify-between px-8 z-20">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-white rounded-xl shadow-sm transition-all"
            >
              <TbMenu2 size={24} />
            </button>
            
            <div>
              <h2 className="text-xl font-black text-slate-900 capitalize tracking-tight flex items-center gap-2">
                <span className="w-2 h-8 bg-primary-500 rounded-full mr-1"></span>
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search - Minimalist */}
            <div className="hidden md:flex items-center bg-white border border-slate-200 rounded-2xl px-4 py-2 w-64 focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500 transition-all group">
              <TbSearch className="text-slate-400 group-focus-within:text-primary-500" size={18} />
              <input 
                type="text" 
                placeholder="Search everything..." 
                className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full text-slate-600 placeholder:text-slate-400"
              />
            </div>

            {/* Notification Bell */}
            <button className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-primary-500 hover:shadow-md transition-all relative">
              <TbBell size={22} />
              <span className="absolute top-3.5 right-3.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>

            <div className="h-10 w-[1px] bg-slate-200 mx-2 hidden md:block"></div>

            {/* Simple Profile Info */}
            <div className="flex items-center gap-3 group">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 leading-none">
                  {account?.acc_fname || 'User'}
                </p>
                <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest mt-1">
                  {account?.acc_duty || 'Management'}
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shadow-sm">
                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400 font-bold">
                  {account?.acc_fname?.charAt(0) || 'U'}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content - Wrapped in a beautiful container */}
        <main className="flex-1 overflow-hidden p-6 pt-0">
          <div className="h-full w-full bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-y-auto custom-scrollbar">
            <div className="p-8 lg:p-10 max-w-[1600px] mx-auto">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;