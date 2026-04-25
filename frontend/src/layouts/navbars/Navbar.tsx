import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TbLogout, TbBell, TbSearch, TbMenu2, TbChevronLeft } from 'react-icons/tb';
import { useMenu } from '../../hooks/useMenu';
import { getIconComponent } from '../../utils/iconMapper';

interface NavbarProps {
    account: any;
    handleLogout: () => void;
}

const Navbar = ({ account, handleLogout }: NavbarProps) => {
    const { menus, loading } = useMenu();
    const location = useLocation();
    const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <>
            <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
                <div className="w-full px-6 lg:px-12">
                    <div className="flex justify-between h-20 items-center">
                        
                        {/* Left Side: Brand Logo */}
                        <div className="flex items-center gap-16 h-full">
                            <Link to="/" className="flex items-center gap-4 group">
                                <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white text-[12px] font-black italic shadow-lg">
                                    S
                                </div>
                                <div className="flex flex-col leading-none">
                                    <span className="text-base font-bold tracking-[0.1em] text-slate-900 uppercase">SUNSHINE</span>
                                    <span className="text-[9px] font-medium text-slate-400 mt-1 tracking-[0.2em] uppercase">Enterprise System</span>
                                </div>
                            </Link>

                            {/* Desktop Navigation Menus - Bold Orange Line */}
                            <div className="hidden lg:flex items-center gap-12 h-full">
                                {!loading && menus.map((menu) => {
                                    const isActive = location.pathname === menu.path || 
                                                     (menu.children && menu.children.some(child => location.pathname === child.path));
                                    const hasChildren = menu.children && menu.children.length > 0;
                                    
                                    return (
                                        <div key={menu.id} className="h-full relative group/menu">
                                            <button
                                                onClick={() => hasChildren ? setActiveDropdown(activeDropdown === menu.id ? null : menu.id) : null}
                                                className={`flex items-center h-full px-2 text-[14px] font-semibold tracking-tight transition-all relative
                                                    ${isActive ? 'text-orange-700' : 'text-slate-500 hover:text-orange-700'}`}
                                            >
                                                {menu.name}
                                                {/* Thicker Deep Orange Line */}
                                                <div className={`absolute bottom-0 left-0 right-0 h-[4.5px] bg-orange-700 transition-all duration-300 transform origin-left
                                                    ${isActive ? 'scale-x-100' : 'scale-x-0 opacity-0 group-hover/menu:scale-x-100 group-hover/menu:opacity-60'}`}></div>
                                            </button>

                                            {/* Dropdown */}
                                            {hasChildren && activeDropdown === menu.id && (
                                                <>
                                                    <div className="fixed inset-0 z-40" onClick={() => setActiveDropdown(null)}></div>
                                                    <div className="absolute left-0 mt-0 w-72 bg-white border border-slate-200 shadow-2xl py-2 z-50 overflow-hidden rounded-none">
                                                        {menu.children?.map((child) => (
                                                            <Link
                                                                key={child.id}
                                                                to={child.path}
                                                                className={`block px-6 py-4 text-[14px] font-medium transition-all
                                                                    ${location.pathname === child.path ? 'text-orange-700 bg-orange-50' : 'text-slate-600 hover:bg-slate-50 hover:text-orange-700'}`}
                                                                onClick={() => setActiveDropdown(null)}
                                                            >
                                                                {child.name}
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Right Side: Actions, Profile & Hamburger */}
                        <div className="flex items-center gap-4 lg:gap-8 h-full">
                            <div className="hidden sm:flex items-center gap-6 text-slate-400">
                                <button className="hover:text-orange-700 transition-colors"><TbSearch size={22} /></button>
                                <div className="relative">
                                    <button className="hover:text-orange-700 transition-colors"><TbBell size={22} /></button>
                                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-700 rounded-full border border-white"></span>
                                </div>
                            </div>

                            <div className="hidden sm:block h-8 w-[1px] bg-slate-200"></div>

                            {/* Profile Info */}
                            <div className="flex items-center gap-4">
                                <div className="text-right leading-tight block">
                                    <p className="text-sm font-semibold text-slate-900 leading-none">{account?.acc_fname || 'User'}</p>
                                    <p className="text-[11px] font-bold text-orange-700 uppercase tracking-widest mt-1.5">ID: {account?.acc_user || '-'}</p>
                                </div>
                                <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white text-[12px] font-black italic shadow-lg shrink-0">
                                    S
                                </div>
                            </div>
                            
                            {/* Hamburger Menu Icon */}
                            <button 
                                onClick={() => setMobileMenuOpen(true)} 
                                className="lg:hidden w-12 h-12 flex items-center justify-center text-slate-900 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors"
                            >
                                <TbMenu2 size={28} />
                            </button>

                            {/* Sign Out */}
                            <div className="hidden lg:flex items-center gap-6 border-l border-slate-100 pl-6">
                                <button 
                                    onClick={handleLogout}
                                    className="text-[12px] font-medium text-slate-400 hover:text-orange-700 transition-colors uppercase tracking-widest"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Sidebar Drawer */}
            <div className={`fixed inset-0 z-[60] transition-all duration-500 ${mobileMenuOpen ? 'visible' : 'invisible'}`}>
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-500" onClick={() => setMobileMenuOpen(false)}></div>
                <div className={`absolute top-0 right-0 bottom-0 w-80 bg-white shadow-2xl transition-transform duration-500 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="p-8 h-full flex flex-col">
                        <div className="flex items-center justify-between mb-10">
                            <span className="text-base font-bold tracking-widest text-slate-900">SUNSHINE</span>
                            <button onClick={() => setMobileMenuOpen(false)} className="w-12 h-12 bg-slate-50 flex items-center justify-center text-slate-400 rounded-2xl">
                                <TbChevronLeft size={28} />
                            </button>
                        </div>

                        <div className="flex-1 space-y-1 overflow-y-auto">
                            {menus.map((menu) => (
                                <div key={menu.id} className="mb-2">
                                    <Link
                                        to={menu.path}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-[15px] font-medium transition-all
                                            ${location.pathname === menu.path ? 'bg-orange-700 text-white shadow-lg shadow-orange-200' : 'text-slate-500 hover:bg-orange-50 hover:text-orange-700'}`}
                                    >
                                        {getIconComponent(menu.icon)({ size: 22 })}
                                        {menu.name}
                                    </Link>
                                </div>
                            ))}
                        </div>

                        <div className="mt-auto pt-6 border-t border-slate-100">
                            <button 
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-3 py-5 bg-orange-100 text-orange-800 font-bold text-[15px] active:scale-95 transition-all rounded-2xl"
                            >
                                <TbLogout size={24} />
                                ลงชื่อออก
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;
