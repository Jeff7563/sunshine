// Main Layout - ครอบหน้าที่ต้อง Authentication
import { useAuth } from '../features/auth/hooks/useAuth';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  TbLayoutDashboard,
  TbShieldLock,
  TbMotorbike,
  TbPackage,
  TbCurrencyDollar,
  TbStar,
  TbShoppingBag,
  TbLogout,
  TbLayoutSidebarLeftCollapse,
} from 'react-icons/tb';
import type { IconType } from 'react-icons';

const menuItems: { path: string; label: string; icon: IconType; color: string }[] = [
  { path: '/dashboard', label: 'Dashboard', icon: TbLayoutDashboard, color: 'text-blue-400' },
  { path: '/motorcycles', label: 'Motorcycles', icon: TbMotorbike, color: 'text-green-400' },
  { path: '/stock', label: 'Stock', icon: TbPackage, color: 'text-yellow-400' },
  { path: '/sales', label: 'Sales', icon: TbCurrencyDollar, color: 'text-emerald-400' },
  { path: '/premiums', label: 'Premiums', icon: TbStar, color: 'text-purple-400' },
  { path: '/products', label: 'Products', icon: TbShoppingBag, color: 'text-pink-400' },
  { path: '/permissions', label: 'Role & Permissions', icon: TbShieldLock, color: 'text-amber-400' },
];

interface MainLayoutProps {
  children?: React.ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  const { user, logout, hasPermission, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useLocalStorage('sidebar-collapsed', false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarWidth = collapsed ? 'w-[68px]' : 'w-64';
  const mainMargin = collapsed ? 'ml-[68px]' : 'ml-64';
  const visibleMenuItems = menuItems.filter((item) => {
    if (item.path === '/permissions') {
      return isAdmin() || hasPermission('/permissions');
    }

    return true;
  });

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${sidebarWidth} bg-gray-900 text-gray-300 flex flex-col fixed h-full left-0 top-0 shadow-xl z-40 transition-all duration-300 ease-in-out`}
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
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-9 h-9 flex-shrink-0 bg-gray-800 hover:bg-gray-700 border border-gray-600/50 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors duration-200 ml-auto"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <TbLayoutSidebarLeftCollapse
              size={20}
              className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : 'rotate-0'}`}
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
          <ul className="space-y-1 px-2">
            {visibleMenuItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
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
                    <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
                      collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-3 opacity-100'
                    }`}>
                      {item.label}
                    </span>
                    {/* Active indicator */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full" />
                    )}
                    {/* Tooltip when collapsed */}
                    {collapsed && (
                      <span className="absolute left-full ml-3 px-2 py-1 bg-gray-800 text-white text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none shadow-lg">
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
              <div className={`min-w-0 overflow-hidden transition-all duration-300 ease-in-out ${
                collapsed ? 'w-0 ml-0 opacity-0' : 'w-32 ml-3 opacity-100'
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
            <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
              collapsed ? 'w-0 ml-0 opacity-0' : 'w-16 ml-3 opacity-100'
            }`}>
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 ${mainMargin} flex flex-col transition-all duration-300 ease-in-out`}>
        <header className="bg-white px-8 py-4 shadow-sm sticky top-0 z-30 flex justify-between items-center">
          <div>
            <h1 className="text-2xl text-gray-800 font-bold">ระบบจัดการมอเตอร์ไซค์</h1>
          </div>
          <div>
            <div className="text-gray-600 text-sm">
              {new Date().toLocaleDateString('th-TH', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;