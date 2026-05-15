import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TbChevronDown, TbChevronUp, TbLogout } from 'react-icons/tb';
import { useMenu } from '../../hooks/useMenu';

interface NavbarProps {
    account: any;
    handleLogout: () => void;
}

const Navbar = ({ account, handleLogout }: NavbarProps) => {
    const { menus } = useMenu();
    const location = useLocation();
    const [activeDropdown, setActiveDropdown] = useState<number | null>(null);

    const permissionLabels = (permissions: any) => {
        if (!permissions) return [];
        const labels: string[] = [];
        if (permissions.view) labels.push('V');
        if (permissions.create) labels.push('C');
        if (permissions.update) labels.push('U');
        if (permissions.cancel) labels.push('X');
        if (permissions.export) labels.push('E');
        if (permissions.print) labels.push('P');
        return labels;
    };

    const isMenuActive = (menu: any) => {
        return location.pathname === menu.path ||
            (menu.children && menu.children.some((child: any) => location.pathname === child.path));
    };

    return (
        <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-[0_6px_20px_rgba(15,23,42,0.10)]">
            <div className="w-full px-4 sm:px-6 lg:px-8">
                <div className="h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-6 min-w-0">
                        <Link to="/" className="flex items-center gap-3 shrink-0">
                            <div className="w-8 h-8 rounded-lg bg-slate-800 text-white text-[11px] font-semibold flex items-center justify-center">S</div>
                            <span className="text-sm font-semibold tracking-[0.07em] text-slate-900 uppercase">Sunshine</span>
                        </Link>

                        <div className="flex items-center gap-1 overflow-visible">
                            {menus.map((menu) => {
                                const isActive = isMenuActive(menu);
                                const hasChildren = !!menu.children?.length;
                                const isDropdownOpen = activeDropdown === menu.id;

                                return (
                                    <div
                                        key={menu.id}
                                        className="relative"
                                        onMouseEnter={() => {
                                            if (hasChildren) setActiveDropdown(menu.id);
                                        }}
                                        onMouseLeave={() => {
                                            if (hasChildren) {
                                                setActiveDropdown((current) => (current === menu.id ? null : current));
                                            }
                                        }}
                                    >
                                        {hasChildren ? (
                                            <button
                                                type="button"
                                                onFocus={() => setActiveDropdown(menu.id)}
                                                className={`h-9 px-3.5 border-b-2 bg-transparent text-[13px] font-medium transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/45 focus-visible:ring-offset-1 ${
                                                    isActive
                                                        ? 'text-orange-700 border-orange-600'
                                                        : 'text-slate-600 border-transparent hover:text-orange-700 hover:border-slate-300'
                                                }`}
                                            >
                                                {menu.name}
                                                {isDropdownOpen ? <TbChevronUp size={14} /> : <TbChevronDown size={14} />}
                                            </button>
                                        ) : (
                                            <Link
                                                to={menu.path}
                                                className={`h-9 px-3.5 border-b-2 bg-transparent text-[13px] font-medium transition-colors flex items-center ${
                                                    isActive
                                                        ? 'text-orange-700 border-orange-600'
                                                        : 'text-slate-600 border-transparent hover:text-orange-700 hover:border-slate-300'
                                                }`}
                                            >
                                                {menu.name}
                                            </Link>
                                        )}

                                        {hasChildren && isDropdownOpen && (
                                            <div className="absolute left-0 top-[calc(100%-1px)] z-50 min-w-[280px] rounded-xl border border-slate-200 bg-white shadow-[0_20px_40px_rgba(15,23,42,0.14)] py-1.5">
                                                {menu.children?.map((child: any) => (
                                                    <Link
                                                        key={child.id}
                                                        to={child.path}
                                                        onClick={() => setActiveDropdown(null)}
                                                        className={`flex items-center justify-between gap-2 px-3.5 py-2 border-b border-transparent text-[13px] transition-colors ${
                                                            location.pathname === child.path
                                                                ? 'text-orange-700 font-medium border-orange-500'
                                                                : 'text-slate-600 hover:text-orange-700 hover:border-slate-300'
                                                        }`}
                                                    >
                                                        <span>{child.name}</span>
                                                        <span className="flex items-center gap-1 shrink-0">
                                                            {permissionLabels(child.permissions).map((label) => (
                                                                <span
                                                                    key={`${child.id}-${label}`}
                                                                    className="h-5 min-w-5 px-1 rounded border border-slate-200 bg-slate-50 text-[10px] leading-5 text-center text-slate-700"
                                                                >
                                                                    {label}
                                                                </span>
                                                            ))}
                                                        </span>
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <div className="h-9 px-3.5 rounded-lg border border-slate-100 bg-slate-50/80 flex items-center gap-2.5">
                            <span className="text-[12px] font-semibold text-slate-800 max-w-[140px] truncate">{account?.acc_fname || 'User'}</span>
                            <span className="text-[11px] text-slate-500">{account?.acc_user || '-'}</span>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 hover:text-white hover:bg-slate-600 transition-colors items-center gap-1.5 flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/45 focus-visible:ring-offset-1"
                        >
                            <TbLogout size={15} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

