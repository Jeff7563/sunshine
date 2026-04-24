import { Outlet, Link, useLocation } from 'react-router-dom';
import { useMenu } from '../hooks/useMenu';
import { useAuth } from '../features/auth/hooks/useAuth';
import { getIconComponent } from '../utils/iconMapper';
import { TbChevronDown, TbLogout, TbUserCircle, TbBell } from 'react-icons/tb';
import { useState, useRef, useEffect } from 'react';

const MainLayout = () => {
  const { menus } = useMenu();
  const { account, logout } = useAuth();
  const location = useLocation();
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => location.pathname.startsWith(path);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-200 h-16 shrink-0 z-50">
        <div className="h-full px-6 flex items-center justify-between">
          {/* Logo & Main Nav */}
          <div className="flex items-center gap-10 h-full">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-100 group-hover:scale-105 transition-transform">
                <span className="text-xl font-black">S</span>
              </div>
              <div className="hidden lg:block">
                <h1 className="text-lg font-black text-gray-900 tracking-tight leading-none">Sunshine</h1>
                <p className="text-[10px] font-bold text-primary-500 uppercase tracking-widest mt-1">Motor Management</p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center h-full gap-1">
              {menus.map((menu) => {
                const Icon = getIconComponent(menu.icon);
                const hasChildren = menu.children && menu.children.length > 0;
                const active = isActive(menu.path);

                return (
                  <div 
                    key={menu.id} 
                    className="relative h-full flex items-center"
                    onMouseEnter={() => hasChildren && setActiveDropdown(menu.id)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    {hasChildren ? (
                      <button 
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all
                          ${active ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                        `}
                      >
                        <Icon className={active ? 'text-primary-500' : 'text-gray-400'} size={18} />
                        {menu.name}
                        <TbChevronDown className={`transition-transform duration-200 ${activeDropdown === menu.id ? 'rotate-180' : ''}`} size={14} />
                      </button>
                    ) : (
                      <Link 
                        to={menu.path}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all
                          ${active ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                        `}
                      >
                        <Icon className={active ? 'text-primary-500' : 'text-gray-400'} size={18} />
                        {menu.name}
                      </Link>
                    )}

                    {/* Submenu Dropdown */}
                    {hasChildren && activeDropdown === menu.id && (
                      <div className="absolute top-[calc(100%-8px)] left-0 pt-2 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="bg-white border border-gray-100 shadow-2xl rounded-2xl py-3 min-w-[240px] overflow-hidden">
                          <div className="px-4 pb-2 mb-2 border-b border-gray-50">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{menu.name}</p>
                          </div>
                          <div className="px-2 space-y-1">
                            {menu.children!.map((child) => {
                              const ChildIcon = getIconComponent(child.icon);
                              const childActive = location.pathname === child.path;
                              return (
                                <Link
                                  key={child.id}
                                  to={child.path}
                                  onClick={() => setActiveDropdown(null)}
                                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all
                                    ${childActive ? 'bg-primary-50 text-primary-700 font-bold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium'}
                                  `}
                                >
                                  <ChildIcon size={16} className={childActive ? 'text-primary-500' : 'text-gray-400'} />
                                  {child.name}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-4">
            <button className="w-10 h-10 rounded-xl hover:bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors relative">
              <TbBell size={22} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-[1px] bg-gray-100 hidden sm:block"></div>
            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-900 leading-none">
                  {account?.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : 'Guest User'}
                </p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                  {account?.acc_duty || 'Standard'}
                </p>
              </div>
              <div className="group relative">
                <button className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-primary-500 hover:text-white transition-all shadow-inner overflow-hidden border border-gray-200">
                  <TbUserCircle size={24} />
                </button>
                <div className="absolute right-0 top-full pt-2 hidden group-hover:block animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="bg-white border border-gray-100 shadow-2xl rounded-2xl py-2 min-w-[180px] overflow-hidden">
                    <button 
                      onClick={() => logout()}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <TbLogout size={18} />
                      ลงชื่อออก
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-gray-50 scroll-smooth">
        <div className="p-6 lg:p-10 max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;