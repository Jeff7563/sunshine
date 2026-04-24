import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useMenu } from '../../hooks/useMenu';
import { getIconComponent, getMenuColor } from '../../utils/iconMapper';
import { useEffect, useState } from 'react';
import {
  TbLogout,
  TbLayoutSidebarLeftCollapse,
  TbX,
  TbChevronDown,
} from 'react-icons/tb';

const Sidebar = () => {
  const { account, logout } = useAuth();
  const { menus, loading: menusLoading } = useMenu();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useLocalStorage('sidebar-collapsed', false);
  const [mobileOpen, setMobileOpen] = useLocalStorage('sidebar-mobile-open', false);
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

  // Close mobile sidebar when route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, setMobileOpen]);

  const sidebarWidth = collapsed ? 'w-[68px]' : 'w-64';

  return (
    <>
      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`${sidebarWidth} bg-gray-900 text-gray-300 flex flex-col fixed h-full left-0 top-0 shadow-xl z-40 transition-all duration-300 ease-in-out lg:static lg:h-screen lg:translate-x-0 lg:z-0 overflow-hidden
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo / Brand + Toggle */}
        <div className="flex items-center h-16 px-3 border-b border-gray-700/50">
          <div className={`flex items-center min-w-0 overflow-hidden transition-all duration-300 ease-in-out ${collapsed ? 'w-0 opacity-0' : 'w-40 opacity-100'}`}>
            <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
              S
            </div>
            <span className="ml-3 text-lg font-bold text-white whitespace-nowrap">
              Sunshine
            </span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {/* Desktop collapse toggle */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex w-9 h-9 flex-shrink-0 bg-gray-800 hover:bg-gray-700 border border-gray-600/50 rounded-lg items-center justify-center text-gray-400 hover:text-white transition-colors duration-200"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <TbLayoutSidebarLeftCollapse
                size={20}
                className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : 'rotate-0'}`}
              />
            </button>
            {/* Mobile close button */}
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden w-9 h-9 flex-shrink-0 bg-gray-800 hover:bg-gray-700 border border-gray-600/50 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors duration-200"
              title="Close sidebar"
            >
              <TbX size={20} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden custom-scrollbar">
          {menusLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
            </div>
          ) : menus.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-400 text-sm">
              ไม่พบเมนู
            </div>
          ) : (
            <ul className="space-y-1 px-2">
              {menus.map((menu) => {
                const isActive = location.pathname === menu.path || (menu.children && menu.children.some(child => location.pathname === child.path));
                const Icon = getIconComponent(menu.icon);
                const color = getMenuColor(menu.code);
                const hasChildren = menu.children && menu.children.length > 0;
                const isExpanded = expandedMenus[menu.id] || false;

                return (
                  <li key={menu.id}>
                    {hasChildren ? (
                      <div>
                        <button
                          onClick={() => toggleSubMenu(menu.id)}
                          title={collapsed ? menu.name : undefined}
                          className={`w-full flex items-center rounded-lg px-3 py-2.5 transition-all duration-200 group relative
                            ${isActive
                              ? 'bg-gray-700/80 text-white'
                              : 'hover:bg-gray-800 text-gray-400 hover:text-white'
                            }`}
                        >
                          <span className={`flex-shrink-0 ${isActive ? color : 'text-gray-400 group-hover:' + color}`}>
                            <Icon size={20} />
                          </span>
                          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-3 opacity-100'}`}>
                            {menu.name}
                          </span>
                          {!collapsed && (
                            <TbChevronDown 
                              size={16} 
                              className={`ml-auto transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                            />
                          )}
                        </button>
                        
                        {/* Submenu items */}
                        {!collapsed && isExpanded && (
                          <ul className="mt-1 ml-4 space-y-1 border-l border-gray-700/50 pl-2">
                            {menu.children!.map((child) => {
                              const isChildActive = location.pathname === child.path;
                              const ChildIcon = getIconComponent(child.icon);
                              return (
                                <li key={child.id}>
                                  <Link
                                    to={child.path}
                                    onClick={handleMenuClick}
                                    className={`flex items-center rounded-lg px-3 py-2 transition-all duration-200 text-sm
                                      ${isChildActive
                                        ? 'text-white font-medium'
                                        : 'text-gray-500 hover:text-white'
                                      }`}
                                  >
                                    <ChildIcon size={16} className="mr-2 opacity-70" />
                                    {child.name}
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
                        title={collapsed ? menu.name : undefined}
                        className={`flex items-center rounded-lg px-3 py-2.5 transition-all duration-200 group relative
                          ${isActive
                            ? 'bg-gray-700/80 text-white'
                            : 'hover:bg-gray-800 text-gray-400 hover:text-white'
                          }`}
                      >
                        <span className={`flex-shrink-0 ${isActive ? color : 'text-gray-400 group-hover:' + color}`}>
                          <Icon size={20} />
                        </span>
                        <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-3 opacity-100'}`}>
                          {menu.name}
                        </span>
                        {/* Active indicator */}
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full" />
                        )}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        {/* User & Logout */}
        <div className="border-t border-gray-700/50 p-3">
          {account && (
            <div className="flex items-center p-2 rounded-lg mb-2 justify-center">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" title={`${account.acc_fname} ${account.acc_lname}`}>
                {account.acc_fname?.charAt(0) || 'U'}
              </div>
              <div className={`min-w-0 overflow-hidden transition-all duration-300 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-3 opacity-100'
                }`}>
                <div className="text-sm font-medium text-white truncate">
                  {account.acc_fname} {account.acc_lname}
                </div>
                <div className="text-xs text-gray-500 truncate">{account.acc_duty || 'User'}</div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className="w-full flex items-center rounded-lg px-3 py-2.5 text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors duration-200 justify-center"
          >
            <TbLogout size={20} className="flex-shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-16 ml-3 opacity-100'
              }`}>
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
