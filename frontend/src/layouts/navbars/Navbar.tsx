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
                        
                        {/* Left Side: Brand & Navigation */}
                        <div className="flex items-center gap-16 h-full">
                            {/* Sharp Square Logo */}
                            <Link to="/" className="flex items-center gap-4 group">
                                <div className="w-10 h-10 bg-slate-900 rounded-none flex items-center justify-center text-white text-[12px] font-black italic shadow-lg transition-all duration-500">
                                    S
                                </div>
                                <div className="flex flex-col leading-none">
                                    <span className="text-base font-bold tracking-[0.1em] text-slate-900 uppercase">SUNSHINE</span>
                                    <span className="text-[9px] font-medium text-slate-400 mt-1 tracking-[0.2em] uppercase">Enterprise System</span>
                                </div>
                            </Link>

                            {/* Navigation Menus - Sharp Tabs */}
                            <div className="hidden lg:flex items-center gap-10 h-full">
                                {!loading && menus.map((menu) => {
                                    const isActive = location.pathname === menu.path || 
                                                     (menu.children && menu.children.some(child => location.pathname === child.path));
                                    const hasChildren = menu.children && menu.children.length > 0;
                                    
                                    return (
                                        <div key={menu.id} className="h-full relative group/menu">
                                            <button
                                                onClick={() => hasChildren ? setActiveDropdown(activeDropdown === menu.id ? null : menu.id) : null}
                                                className={`flex items-center h-full px-1 text-[14px] font-medium tracking-tight transition-all
                                                    ${isActive ? 'text-slate-900 border-b-2 border-slate-900' : 'text-slate-400 hover:text-slate-900'}`}
                                            >
                                                {menu.name}
                                            </button>

                                            {/* Sharp Dropdown */}
                                            {hasChildren && activeDropdown === menu.id && (
                                                <>
                                                    <div className="fixed inset-0 z-40" onClick={() => setActiveDropdown(null)}></div>
                                                    <div className="absolute left-0 mt-0 w-72 bg-white border border-slate-200 shadow-xl py-2 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 rounded-none">
                                                        {menu.children?.map((child) => (
                                                            <Link
                                                                key={child.id}
                                                                to={child.path}
                                                                className={`block px-6 py-3.5 text-[14px] font-medium transition-all
                                                                    ${location.pathname === child.path ? 'text-slate-900 bg-slate-50' : 'text-slate-500 hover:bg-slate-50'}`}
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

                        {/* Right Side: Actions & Profile */}
                        <div className="flex items-center gap-8 h-full">
                            <div className="hidden xl:flex items-center gap-8 text-slate-400">
                                <button className="hover:text-slate-900 transition-colors duration-300"><TbSearch size={22} /></button>
                                <div className="relative">
                                    <button className="hover:text-slate-900 transition-colors duration-300"><TbBell size={22} /></button>
                                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 rounded-none border border-white"></span>
                                </div>
                            </div>

                            <div className="hidden sm:block h-8 w-[1px] bg-slate-200"></div>

                            {/* User Profile - Sharp Style */}
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-4">
                                    {/* Sharp Square Avatar */}
                                    <div className="w-10 h-10 bg-slate-900 rounded-none flex items-center justify-center text-white text-[12px] font-black italic shadow-lg border border-white/10 shrink-0">
                                        S
                                    </div>
                                    
                                    <div className="text-right leading-tight hidden sm:block">
                                        <p className="text-sm font-semibold text-slate-900">{account?.acc_fname || 'User'}</p>
                                        <p className="text-[11px] font-bold text-orange-500 uppercase tracking-widest mt-1">ID: {account?.acc_user || '-'}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-6 border-l border-slate-100 pl-6 ml-2">
                                    <button 
                                        onClick={handleLogout}
                                        className="text-[12px] font-medium text-slate-400 hover:text-red-500 transition-colors uppercase tracking-widest"
                                    >
                                        Sign Out
                                    </button>
                                </div>
                            </div>

                            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden w-12 h-12 bg-white flex items-center justify-center text-slate-900 border border-slate-200 rounded-none">
                                <TbMenu2 size={28} />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Drawer - Sharp Style */}
            <div className={`fixed inset-0 z-[60] transition-all duration-500 ${mobileMenuOpen ? 'visible' : 'invisible'}`}>
                <div className="absolute inset-0 bg-slate-900/40 transition-opacity duration-500" onClick={() => setMobileMenuOpen(false)}></div>
                <div className={`absolute top-0 left-0 bottom-0 w-80 bg-white shadow-2xl transition-transform duration-500 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="p-8 h-full flex flex-col">
                        <div className="flex items-center justify-between mb-10">
                            <span className="text-base font-bold tracking-widest">SUNSHINE</span>
                            <button onClick={() => setMobileMenuOpen(false)} className="w-12 h-12 bg-slate-50 flex items-center justify-center text-slate-400 rounded-none">
                                <TbChevronLeft size={28} />
                            </button>
                        </div>

                        <div className="flex-1 space-y-1 overflow-y-auto">
                            {menus.map((menu) => (
                                <div key={menu.id} className="mb-2">
                                    <Link
                                        to={menu.path}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center gap-4 px-6 py-4 rounded-none text-[15px] font-medium transition-all
                                            ${location.pathname === menu.path ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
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
                                className="w-full flex items-center justify-center gap-3 py-5 bg-red-50 text-red-500 font-bold text-[15px] active:scale-95 transition-all rounded-none"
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
