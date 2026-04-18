import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useEffect } from 'react';
import {
  TbLayoutDashboard,
  TbMotorbike,
  TbPackage,
  TbCurrencyDollar,
  TbShoppingBag,
  TbGift,
  TbTag,
  TbLogout,
  TbLayoutSidebarLeftCollapse,
  TbX,
} from 'react-icons/tb';
import type { IconType } from 'react-icons';

const menuItems: { path: string; label: string; icon: IconType; color: string }[] = [
  { path: '/dashboard', label: 'Dashboard', icon: TbLayoutDashboard, color: 'text-blue-400' },
  { path: '/motorcycles', label: 'Motorcycles', icon: TbMotorbike, color: 'text-green-400' },
  { path: '/stock', label: 'Stock', icon: TbPackage, color: 'text-yellow-400' },
  { path: '/sales', label: 'Sales', icon: TbCurrencyDollar, color: 'text-emerald-400' },
  { path: '/premiums', label: 'Premiums', icon: TbGift, color: 'text-rose-400' },
  { path: '/setup-product', label: 'Setup สินค้า', icon: TbShoppingBag, color: 'text-pink-400' },
  { path: '/products', label: 'Products', icon: TbTag, color: 'text-purple-400' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useLocalStorage('sidebar-collapsed', false);
  const [mobileOpen, setMobileOpen] = useLocalStorage('sidebar-mobile-open', false);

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
          <ul className="space-y-1 px-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={handleMenuClick}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center rounded-lg px-3 py-2.5 transition-all duration-200 group relative
                      ${isActive
                        ? 'bg-gray-700/80 text-white'
                        : 'hover:bg-gray-800 text-gray-400 hover:text-white'
                      }`}
                  >
                    <span className={`flex-shrink-0 ${isActive ? item.color : 'text-gray-400 group-hover:' + item.color}`}>
                      <Icon size={20} />
                    </span>
                    <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-3 opacity-100'
                      }`}>
                      {item.label}
                    </span>
                    {/* Active indicator */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full" />
                    )}
                    {/* Tooltip when collapsed (desktop only) */}
                    {collapsed && (
                      <span className="hidden lg:block absolute left-full ml-3 px-2 py-1 bg-gray-800 text-white text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none shadow-lg">
                        {item.label}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User & Logout */}
        <div className="border-t border-gray-700/50 p-3">
          {user && (
            <div className="flex items-center p-2 rounded-lg mb-2 justify-center">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" title={`${user.first_name} ${user.last_name}`}>
                {user.first_name?.charAt(0) || 'U'}
              </div>
              <div className={`min-w-0 overflow-hidden transition-all duration-300 ease-in-out ${collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-3 opacity-100'
                }`}>
                <div className="text-sm font-medium text-white truncate">
                  {user.first_name} {user.last_name}
                </div>
                <div className="text-xs text-gray-500 truncate">{user.duty || 'User'}</div>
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
