import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useMenu } from '../../hooks/useMenu';
import { getIconComponent } from '../../utils/iconMapper';
import { useEffect, useState } from 'react';
import {
  TbLogout,
  TbLayoutSidebarLeftCollapse,
  TbChevronDown,
  TbUserCircle,
  TbX,
} from 'react-icons/tb';

const Navbar = () => {
  const { account, logout } = useAuth();
  const { menus, loading: menusLoading } = useMenu();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useLocalStorage('navbar-collapsed', false);
  const [mobileOpen, setMobileOpen] = useLocalStorage('navbar-mobile-open', false);
  const [expandedMenus, setExpandedMenus] = useState<Record<number, boolean>>({});

  const toggleSubMenu = (menuId: number) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleMenuClick = () => {
    setMobileOpen(false);
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, setMobileOpen]);

  const sidebarWidth = collapsed ? 'w-[80px]' : 'w-72';

  return (
    <>
      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`${sidebarWidth} bg-white text-slate-600 flex flex-col fixed h-full left-0 top-0 shadow-xl z-50 transition-all duration-500 ease-in-out lg:static lg:h-screen lg:translate-x-0 lg:z-0 overflow-hidden border-r border-slate-200
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Brand Section */}
        <div className="relative flex items-center h-20 px-4 mb-2 border-b border-slate-50">
          <Link to="/" className="flex-1 flex items-center min-w-0 overflow-hidden">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary-500/20 transform hover:rotate-3 transition-transform duration-300 flex-shrink-0">
              <span className="text-2xl font-black italic">S</span>
            </div>
            <div className={`ml-4 transition-all duration-500 ease-in-out ${collapsed ? 'w-0 opacity-0 invisible' : 'w-40 opacity-100 visible'}`}>
              <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">Sunshine</h1>
              <p className="text-[10px] font-bold text-primary-500 uppercase tracking-[0.2em] mt-1">Management</p>
            </div>
          </Link>
          
          {/* Mobile Close Button */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 text-slate-400 hover:text-primary-500 hover:bg-slate-50 rounded-xl transition-all"
          >
            <TbX size={24} />
          </button>
          
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="absolute -right-3 top-1/2 -translate-y-1/2 hidden lg:flex w-6 h-6 bg-white text-slate-400 border border-slate-200 rounded-full items-center justify-center shadow-sm hover:text-primary-500 hover:border-primary-200 transition-all"
            >
              <TbLayoutSidebarLeftCollapse size={14} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto overflow-x-hidden custom-scrollbar space-y-8">
          {menusLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-1">
                {!collapsed && (
                  <p className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Menu</p>
                )}
                <ul className="space-y-1.5">
                  {menus.map((menu) => {
                    const isAnyChildActive = menu.children && menu.children.some(child => location.pathname === child.path);
                    const isActive = location.pathname === menu.path || isAnyChildActive;
                    const Icon = getIconComponent(menu.icon);
                    const hasChildren = menu.children && menu.children.length > 0;
                    const isExpanded = expandedMenus[menu.id] || (isAnyChildActive && expandedMenus[menu.id] !== false);

                    return (
                      <li key={menu.id} className="relative px-1">
                        {hasChildren ? (
                          <div className="space-y-1">
                            <button
                              onClick={() => toggleSubMenu(menu.id)}
                              className={`w-full flex items-center px-4 py-3 transition-all duration-300 group relative
                                ${isActive 
                                  ? 'text-slate-900' 
                                  : 'text-slate-600 hover:text-primary-500'
                                }`}
                            >
                              <span className={`flex-shrink-0 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-primary-500' : 'text-slate-400 group-hover:text-primary-500'}`}>
                                <Icon size={22} />
                              </span>
                              <span className={`text-sm font-bold whitespace-nowrap overflow-hidden transition-all duration-500 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-4 opacity-100'}`}>
                                {menu.name}
                              </span>
                              {!collapsed && (
                                <TbChevronDown 
                                  size={16} 
                                  className={`ml-auto transition-transform duration-300 opacity-40 ${isExpanded ? 'rotate-180 opacity-100 text-primary-500' : ''}`}
                                />
                              )}
                              {/* Underline Indicator */}
                              <div className={`absolute bottom-1 left-12 right-4 h-0.5 bg-primary-500 transition-all duration-300 origin-left ${isActive || collapsed ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                            </button>
                            
                            {/* Submenu */}
                            {!collapsed && isExpanded && (
                              <ul className="mt-1 ml-6 space-y-1 border-l border-slate-100 pl-4 animate-in slide-in-from-top-2 duration-300">
                                {menu.children!.map((child) => {
                                  const isChildActive = location.pathname === child.path;
                                  return (
                                    <li key={child.id}>
                                      <Link
                                        to={child.path}
                                        onClick={handleMenuClick}
                                        className={`flex items-center px-4 py-2.5 transition-all duration-300 text-sm relative group
                                          ${isChildActive
                                            ? 'text-primary-600 font-bold'
                                            : 'text-slate-500 hover:text-primary-500'
                                          }`}
                                      >
                                        <span className={`w-1.5 h-1.5 rounded-full mr-3 transition-all duration-300 ${isChildActive ? 'bg-primary-500 scale-125' : 'bg-slate-300 group-hover:bg-primary-300'}`} />
                                        {child.name}
                                        {/* Underline for Submenu */}
                                        <div className={`absolute bottom-1 left-8 right-4 h-0.5 bg-primary-400 transition-all duration-300 origin-left ${isChildActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>
                        ) : (
                          <Link
                            to={menu.path}
                            onClick={handleMenuClick}
                            className={`flex items-center px-4 py-3 transition-all duration-300 group relative
                              ${isActive
                                ? 'text-primary-600'
                                : 'text-slate-600 hover:text-primary-500'
                              }`}
                          >
                            <span className={`flex-shrink-0 transition-transform duration-300 group-hover:rotate-6 ${isActive ? 'text-primary-500' : 'text-slate-400 group-hover:text-primary-500'}`}>
                              <Icon size={22} />
                            </span>
                            <span className={`text-sm font-bold whitespace-nowrap overflow-hidden transition-all duration-500 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-4 opacity-100'}`}>
                              {menu.name}
                            </span>
                            {/* Underline Indicator */}
                            <div className={`absolute bottom-1 left-12 right-4 h-0.5 bg-primary-500 transition-all duration-300 origin-left ${isActive || collapsed ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                          </Link>
                        )}
                        {/* Tooltip for collapsed mode */}
                        {collapsed && (
                          <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
                            {menu.name}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </nav>

        {/* User Profile Section */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/30">
          {account && (
            <div className={`flex items-center rounded-2xl p-3 transition-all duration-500 ${collapsed ? 'justify-center bg-transparent' : 'bg-white border border-slate-200/50 mb-4 shadow-sm'}`}>
              <div className="relative group">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 text-base font-black group-hover:text-primary-500 transition-colors">
                  {account.acc_fname?.charAt(0) || <TbUserCircle size={24} />}
                </div>
                <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              
              <div className={`min-w-0 transition-all duration-500 overflow-hidden ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-40 ml-4 opacity-100'}`}>
                <p className="text-sm font-bold text-slate-900 truncate leading-none mb-1">
                  {account.acc_fname}
                </p>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider truncate">
                  {account.acc_duty || 'System User'}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className={`w-full flex items-center rounded-xl px-4 py-3 text-slate-500 hover:text-red-500 hover:bg-red-50 transition-all duration-300 group ${collapsed ? 'justify-center' : ''}`}
          >
            <TbLogout size={20} className="flex-shrink-0 group-hover:-translate-x-1 transition-transform" />
            <span className={`text-sm font-bold whitespace-nowrap overflow-hidden transition-all duration-500 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-24 ml-4 opacity-100'}`}>
              ลงชื่อออก
            </span>
          </button>
        </div>

        {/* Toggle Collapse - Bottom Floating (Only if collapsed) */}
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="flex items-center justify-center py-4 text-slate-400 hover:text-primary-500 transition-colors"
          >
            <TbLayoutSidebarLeftCollapse size={20} className="rotate-180" />
          </button>
        )}
      </aside>
    </>
  );
};

export default Navbar;
