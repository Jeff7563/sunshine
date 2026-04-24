import { Link, useLocation } from 'react-router-dom';
import { TbLogout, TbUserCircle, TbBell, TbChevronDown } from 'react-icons/tb';
import { useMenu } from '../../hooks/useMenu';
import { getIconComponent } from '../../utils/iconMapper';

interface NavbarProps {
    account: any;
    handleLogout: () => void;
}

const Navbar = ({ account, handleLogout }: NavbarProps) => {
    const { menus, loading } = useMenu();
    const location = useLocation();

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    {/* Left: Logo & Menus */}
                    <div className="flex items-center gap-8">
                        {/* Logo */}
                        <Link to="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white font-black italic shadow-lg shadow-orange-500/20">
                                S
                            </div>
                            <span className="text-xl font-black tracking-tighter text-slate-900">SUNSHINE</span>
                        </Link>

                        {/* Navigation Menus */}
                        <div className="hidden lg:flex items-center gap-1">
                            {loading ? (
                                <div className="h-4 w-24 bg-slate-100 animate-pulse rounded"></div>
                            ) : (
                                menus.map((menu) => {
                                    const Icon = getIconComponent(menu.icon);
                                    const isActive = location.pathname === menu.path || 
                                                     (menu.children && menu.children.some(child => location.pathname === child.path));
                                    const hasChildren = menu.children && menu.children.length > 0;

                                    return (
                                        <div key={menu.id} className="relative group">
                                            <Link
                                                to={hasChildren ? '#' : menu.path}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all
                                                    ${isActive 
                                                        ? 'text-orange-500 bg-orange-50' 
                                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                                    }`}
                                            >
                                                <Icon size={18} className={isActive ? 'text-orange-500' : 'text-slate-400'} />
                                                {menu.name}
                                                {hasChildren && <TbChevronDown size={14} className="opacity-50" />}
                                            </Link>

                                            {/* Dropdown for children */}
                                            {hasChildren && (
                                                <div className="absolute left-0 mt-1 w-56 bg-white border border-slate-200 shadow-xl rounded-2xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                                                    {menu.children?.map((child) => (
                                                        <Link
                                                            key={child.id}
                                                            to={child.path}
                                                            className={`block px-4 py-2.5 text-sm font-medium transition-colors
                                                                ${location.pathname === child.path 
                                                                    ? 'text-orange-500 bg-orange-50' 
                                                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                                                }`}
                                                        >
                                                            {child.name}
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-slate-400 hover:text-orange-500 transition-colors relative">
                            <TbBell size={22} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        
                        <div className="h-6 w-[1px] bg-slate-200 mx-1"></div>

                        {/* User Profile */}
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold leading-none">{account?.acc_fname || 'User'}</p>
                                <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">{account?.acc_duty || 'Admin'}</p>
                            </div>
                            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                                <TbUserCircle size={24} />
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                title="ลงชื่อออก"
                            >
                                <TbLogout size={22} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
