'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, LogOut, Menu, X } from 'lucide-react';
import { authService } from '@/lib/services/authService';
import { menuService } from '@/lib/services/menuService';
import type { User as UserType, MenuPermission } from '@/lib/types/auth';

const isNavigableMenu = (menu: MenuPermission) => Boolean(menu.menu_path && menu.menu_path !== '#');

export default function Navbar() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [menus, setMenus] = useState<MenuPermission[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // ตรวจสอบสถานะการ login
    const checkAuth = async () => {
      const authenticated = authService.isAuthenticated();
      setIsLoggedIn(authenticated);
      if (authenticated) {
        setUser(authService.getUser());
        const userMenus = await menuService.getMyMenus();
        setMenus(userMenus.filter(isNavigableMenu));
      } else {
        setUser(null);
        setMenus([]);
      }
    };

    checkAuth();
    // ตรวจสอบทุกครั้งที่ component แสดงผล
    window.addEventListener('storage', checkAuth);
    // ตรวจสอบเมื่อมีการ login/logout
    window.addEventListener('auth-change', checkAuth);
    
    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('auth-change', checkAuth);
    };
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    setIsLoggedIn(false);
    setUser(null);
    setMenus([]);
    setIsMobileMenuOpen(false);
    router.push('/');
    router.refresh();
  };

  return (
    <nav className="bg-white text-black shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold tracking-wider hover:text-gray-600 transition-colors">
              SUNSHINE
            </Link>
          </div>

          {/* Navigation Links - Desktop */}
          <div className="hidden md:flex items-center space-x-8">
            {isLoggedIn && menus.length > 0 && (
              <>
                {menus.map((menu) => (
                  <Link
                    key={menu.menu_id}
                    href={menu.menu_path || menuService.getMenuPath(menu.menu_code)}
                    className="text-sm font-normal text-black hover:text-gray-600 transition-colors"
                  >
                    {menu.menu_name}
                  </Link>
                ))}
              </>
            )}
          </div>

          {/* Login Button - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                <Link href="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-black transition-colors">
                  <User size={18} />
                  <span className="text-sm font-normal">
                    {user?.first_name || user?.username || 'ผู้ใช้'}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-6 py-2 text-xs font-semibold text-black border border-black hover:bg-black hover:text-white transition-all"
                >
                  <LogOut size={16} />
                  <span>ออกจากระบบ</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="px-6 py-2 text-xs font-semibold text-black border border-black hover:bg-black hover:text-white transition-all"
              >
                เข้าสู่ระบบ
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-black hover:text-gray-600"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            {/* Mobile Navigation Links */}
            {isLoggedIn && menus.length > 0 && (
              <div className="flex flex-col space-y-3 mb-4">
                {menus.map((menu) => (
                  <Link
                    key={menu.menu_id}
                    href={menu.menu_path || menuService.getMenuPath(menu.menu_code)}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-sm font-normal text-black hover:text-gray-600 transition-colors px-2 py-1"
                  >
                    {menu.menu_name}
                  </Link>
                ))}
              </div>
            )}

            {/* Mobile Login/Logout */}
            <div className="border-t border-gray-200 pt-4">
              {isLoggedIn ? (
                <>
                  <div className="flex items-center space-x-2 text-gray-700 px-2 mb-3">
                    <User size={18} />
                    <span className="text-sm font-normal">
                      {user?.first_name || user?.username || 'ผู้ใช้'}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center space-x-2 px-6 py-3 text-sm font-semibold text-black border border-black hover:bg-black hover:text-white transition-all"
                  >
                    <LogOut size={16} />
                    <span>ออกจากระบบ</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full text-center px-6 py-3 text-sm font-semibold text-black border border-black hover:bg-black hover:text-white transition-all"
                >
                  เข้าสู่ระบบ
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
