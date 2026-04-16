// Main Layout - ครอบหน้าที่ต้อง Authentication
import { useAuth } from '../features/auth/hooks/useAuth';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FaChartBar, FaMotorcycle, FaBox, FaReceipt, FaGem, FaBagShopping, FaDoorOpen } from 'react-icons/fa6';

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: FaChartBar },
  { path: '/motorcycles', label: 'Motorcycles', icon: FaMotorcycle },
  { path: '/stock', label: 'Stock', icon: FaBox },
  { path: '/sales', label: 'Sales', icon: FaReceipt },
  { path: '/premiums', label: 'Premiums', icon: FaGem },
  { path: '/products', label: 'Products', icon: FaBagShopping },
];

interface MainLayoutProps {
  children?: React.ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-72 bg-gradient-to-br from-purple-600 to-purple-800 text-white flex flex-col fixed h-full left-0 top-0 shadow-lg z-40">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-3xl font-bold">☀️ Sunshine</h2>
          <p className="text-sm text-purple-200 mt-2">Motorcycle Management</p>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-6 py-4 text-white transition-all duration-300 border-l-3 border-transparent hover:bg-white/10 hover:border-white ${
                  location.pathname === item.path ? 'bg-white/20 border-white font-semibold' : ''
                }`}
              >
                <IconComponent className="text-xl w-8 text-center mr-4" />
                <span className="flex-1">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/10">
          {user && (
            <div className="flex items-center p-4 bg-white/10 rounded-lg mb-4">
              <div className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center text-xl font-bold mr-4">
                {user.first_name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">
                  {user.first_name} {user.last_name}
                </div>
                <div className="text-sm text-purple-200">{user.duty || 'User'}</div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full px-4 py-3 bg-white/10 text-white border border-white/30 rounded-lg hover:bg-white/20 transition-all duration-300 text-sm flex items-center justify-center gap-2"
          >
            <FaDoorOpen className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 flex flex-col">
        <header className="bg-white px-8 py-4 shadow-sm sticky top-0 z-50 flex justify-between items-center">
          <div className="left">
            <h1 className="text-2xl text-gray-800 font-bold">ระบบจัดการมอเตอร์ไซค์</h1>
          </div>
          <div className="right">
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