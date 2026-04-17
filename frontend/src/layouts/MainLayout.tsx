import { Outlet } from 'react-router-dom';
import Sidebar from './sidebars/Sidebar';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { TbMenu } from 'react-icons/tb';

interface MainLayoutProps {
  children?: React.ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  const [mobileOpen, setMobileOpen] = useLocalStorage('sidebar-mobile-open', false);

  return (
    <div className="flex h-screen bg-gray-100 relative overflow-hidden">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="bg-white px-4 lg:px-8 py-4 shadow-sm sticky top-0 z-30 flex justify-between items-center">
          <div className="flex items-center gap-4">
            {/* Mobile hamburger menu */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-10 h-10 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title="Toggle menu"
            >
              <TbMenu size={24} />
            </button>
            <h1 className="text-xl lg:text-2xl text-gray-800 font-bold">ระบบจัดการมอเตอร์ไซค์</h1>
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

        <div className="flex-1 p-4 lg:p-8 overflow-y-auto overflow-x-hidden">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;