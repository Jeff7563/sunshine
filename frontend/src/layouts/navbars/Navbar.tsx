/**
 * Navbar บน — แสดงโมดูลจาก RBAC
 *
 * ข้อมูล `modules` / `roleCodes` มาจาก:
 * `useModule()` → `useAuth()` → profile API → backend `session.rs::load_accessible_modules`
 *
 * แต่ละ child ใน dropdown ใช้ `route_path` จาก DB ต้องตรงกับ route ใน `routes/appRoutes.tsx`
 * ตั้งค่า RBAC: `docs/adding-page-menu-rbac.md`
 */
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TbChevronDown, TbLayoutGrid, TbLogout, TbMenu2, TbX } from 'react-icons/tb';
import { useModule } from '@/regionAPI/hooks/useModule';

interface NavbarProps {
    account: any;
    handleLogout: () => void;
}

const Navbar = ({ account, handleLogout }: NavbarProps) => {
    const { modules, roleCodes } = useModule();
    const location = useLocation();
    const [activeDropdown, setActiveDropdown] = useState<number | string | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const departmentKey = account?.department_key || account?.dep_key || account?.dep_id || '-';
    const displayRoleCodes = (Array.isArray(roleCodes) ? roleCodes : [])
        .map((code) => String(code).trim().toUpperCase())
        .filter(Boolean);
    const safeModules = Array.isArray(modules) ? modules : [];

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

    const activeTitle = useMemo(() => {
        const parent = safeModules.find((module: any) => isMenuActive(module));
        if (parent) {
            return String(parent.name || '').toUpperCase();
        }
        return 'CONTROL CENTER';
    }, [safeModules, location.pathname]);

    const getNavChildren = (module: any) =>
        (Array.isArray(module.children) ? module.children : []).filter(
            (child: any) => typeof child?.path === 'string' && child.path.trim().length > 0
        );

    const renderPermissionBadges = (permissions: any, compact = false) => {
        const labels = permissionLabels(permissions);
        if (labels.length === 0) return null;

        return (
            <span className={`flex items-center gap-1 shrink-0 ${compact ? 'ml-1' : ''}`}>
                {labels.map((label) => (
                    <span
                        key={`${compact ? 'compact' : 'normal'}-${label}`}
                        className={`rounded border text-center font-semibold ${
                            compact
                                ? 'h-4 min-w-4 px-1 border-zinc-300/80 bg-white/85 text-[9px] leading-4 text-zinc-600'
                                : 'h-5 min-w-5 px-1 border-blue-200 bg-blue-50 text-[10px] leading-5 text-blue-700'
                        }`}
                    >
                        {label}
                    </span>
                ))}
            </span>
        );
    };

    return (
        <nav className="sticky top-0 z-[200] border-b border-zinc-200/80 bg-white/75 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60">
            <div className="w-full px-3 md:px-4 py-2.5">
                <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex flex-1 items-center gap-3 overflow-visible">
                        <Link to="/" className="shrink-0 px-2 py-1 transition-opacity hover:opacity-80">
                            <div className="flex items-center gap-3 leading-none">
                                <div 
                                    className="h-10 w-10 rounded-xl text-[color:var(--color-primary-text,#fff)] font-black text-lg flex items-center justify-center shadow-sm shrink-0"
                                    style={{ backgroundColor: 'var(--color-primary-600)', boxShadow: '0 1px 2px 0 rgba(var(--color-primary-600-rgb), 0.2)' }}
                                >U</div>
                                <div className="hidden sm:block">
                                    <p className="text-[16px] tracking-wide font-black uppercase text-zinc-900">
                                        UI<span className="text-primary-600">UKH</span>
                                    </p>
                                    <p className="text-[10px] text-zinc-500 font-semibold uppercase mt-0.5 tracking-wider">{activeTitle}</p>
                                </div>
                            </div>
                        </Link>

                        <div className="hidden md:block flex-1 min-w-0 overflow-visible">
                            <div className="flex flex-nowrap items-center gap-1.5 pr-2">
                                {safeModules.map((module: any) => {
                                    const moduleId = module.id ?? module.code ?? module.name;
                                    const navChildren = getNavChildren(module);
                                    const isActive = isMenuActive(module);
                                    const hasDropdown = navChildren.length > 0;
                                    const isDropdownOpen = activeDropdown === moduleId;

                                    const tabClassName = `inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-bold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/30 ${
                                        isActive
                                            ? 'text-zinc-900 border-b-2 border-primary-600'
                                            : 'text-zinc-600 hover:text-primary-600 border-b-2 border-transparent'
                                    }`;

                                    return (
                                        <div
                                            key={moduleId}
                                            className="relative shrink-0"
                                            onMouseEnter={() => {
                                                if (hasDropdown) setActiveDropdown(moduleId);
                                            }}
                                            onMouseLeave={() => {
                                                if (hasDropdown) {
                                                    setActiveDropdown((current) => (current === moduleId ? null : current));
                                                }
                                            }}
                                        >
                                            {hasDropdown ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveDropdown((current) => (current === moduleId ? null : moduleId))
                                                    }
                                                    onFocus={() => setActiveDropdown(moduleId)}
                                                    className={tabClassName}
                                                >
                                                    <TbLayoutGrid className={`h-3.5 w-3.5 ${isActive ? 'text-primary-600' : 'text-zinc-400'}`} />
                                                    <span>{module.name}</span>
                                                    <TbChevronDown className={`h-3 w-3 ${isDropdownOpen ? 'rotate-180' : ''} transition-transform`} />
                                                    {renderPermissionBadges(module.permissions, true)}
                                                </button>
                                            ) : (
                                                <Link to={module.path || '/dashboard'} className={tabClassName}>
                                                    <TbLayoutGrid className={`h-3.5 w-3.5 ${isActive ? 'text-primary-600' : 'text-zinc-400'}`} />
                                                    <span>{module.name}</span>
                                                    {renderPermissionBadges(module.permissions, true)}
                                                </Link>
                                            )}

                                            {hasDropdown && isDropdownOpen && (
                                                <div className="absolute left-0 top-full z-[100] pt-1">
                                                    <div className="min-w-[280px] border border-zinc-200 bg-white/95 backdrop-blur-xl p-2 shadow-[0_16px_30px_rgba(15,23,42,0.12)]">
                                                        <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                                                            {module.name}
                                                        </p>
                                                        {navChildren.map((child: any) => (
                                                            <Link
                                                                key={child.id ?? child.code ?? child.name}
                                                                to={child.path}
                                                                onClick={() => setActiveDropdown(null)}
                                                                className={`mt-1 flex items-center justify-between gap-2 px-3 py-2.5 text-[12px] font-semibold transition-colors ${
                                                                    location.pathname === child.path
                                                                        ? 'bg-primary-600/10 text-primary-600'
                                                                        : 'text-zinc-700 hover:bg-primary-600/10 hover:text-primary-600'
                                                                }`}
                                                            >
                                                                <span>{child.name}</span>
                                                                {renderPermissionBadges(child.permissions)}
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <div className="hidden lg:flex items-center gap-2 px-1 py-1">
                            <div className="h-7 w-7 rounded-full bg-zinc-200 text-zinc-700 text-[11px] font-black flex items-center justify-center">
                                {String(account?.acc_fname || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div className="flex flex-col leading-tight">
                                <span className="max-w-[120px] truncate text-[11px] font-semibold text-zinc-800">{account?.acc_fname || 'User'}</span>
                                <span className="text-[9px] text-zinc-500 uppercase tracking-wider">
                                    DEP {departmentKey} {account?.branch_name && `| สาขา ${account.branch_name}`}
                                </span>
                            </div>
                            <div className="h-6 w-px bg-zinc-300" />
                            <div className="flex max-w-[180px] items-center gap-1 flex-wrap">
                                {displayRoleCodes.length > 0 ? displayRoleCodes.map((code) => (
                                    <span key={code} className="border-b border-zinc-300 px-1 py-0.5 text-[9px] font-bold uppercase text-zinc-700">
                                        {code}
                                    </span>
                                )) : (
                                    <span className="text-[9px] text-zinc-400">NO ROLE</span>
                                )}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-700 transition-all hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/40"
                        >
                            <TbLogout size={13} />
                            <span>Logout</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            className="md:hidden inline-flex items-center justify-center h-9 w-9 text-zinc-700"
                            aria-label="toggle mobile menu"
                        >
                            {mobileMenuOpen ? <TbX size={18} /> : <TbMenu2 size={18} />}
                        </button>
                    </div>
                </div>

                {mobileMenuOpen && (
                    <div className="md:hidden mt-3 border-t border-zinc-200 bg-white/95 backdrop-blur-xl pt-2.5 space-y-2">
                        <div className="space-y-1.5">
                            {safeModules.map((module: any) => {
                                const moduleId = module.id ?? module.code ?? module.name;
                                const navChildren = getNavChildren(module);
                                const isActive = isMenuActive(module);
                                const hasDropdown = navChildren.length > 0;
                                const isOpen = activeDropdown === moduleId;

                                if (!hasDropdown) {
                                    return (
                                        <Link
                                            key={moduleId}
                                            to={module.path || '/dashboard'}
                                            onClick={() => setMobileMenuOpen(false)}
                                            className={`flex items-center justify-between px-2.5 py-2 text-[12px] font-semibold ${
                                                isActive
                                                    ? 'text-zinc-900 bg-zinc-100'
                                                    : 'text-zinc-700'
                                            }`}
                                        >
                                            <span>{module.name}</span>
                                            {renderPermissionBadges(module.permissions)}
                                        </Link>
                                    );
                                }

                                return (
                                    <div key={moduleId} className="border-b border-zinc-200/70 pb-1">
                                        <button
                                            type="button"
                                            onClick={() => setActiveDropdown((prev) => (prev === moduleId ? null : moduleId))}
                                            className={`w-full flex items-center justify-between px-2.5 py-2 text-[12px] font-semibold ${
                                                isActive ? 'text-zinc-900' : 'text-zinc-700'
                                            }`}
                                        >
                                            <span className="flex items-center gap-1.5">
                                                {module.name}
                                                {renderPermissionBadges(module.permissions, true)}
                                            </span>
                                            <TbChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                                        </button>
                                        {isOpen && (
                                            <div className="px-2 pb-2 space-y-1.5">
                                                {navChildren.map((child: any) => (
                                                    <Link
                                                        key={child.id ?? child.code ?? child.name}
                                                        to={child.path}
                                                        onClick={() => {
                                                            setMobileMenuOpen(false);
                                                            setActiveDropdown(null);
                                                        }}
                                                        className={`flex items-center justify-between px-2 py-1.5 text-[11px] ${
                                                            location.pathname === child.path
                                                                ? 'bg-zinc-100 text-zinc-900 font-semibold'
                                                                : 'text-zinc-700'
                                                        }`}
                                                    >
                                                        <span>{child.name}</span>
                                                        {renderPermissionBadges(child.permissions)}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="pt-1 border-t border-zinc-200 flex items-center justify-between">
                            <div className="text-[10px] text-zinc-500">
                                <p className="font-semibold text-zinc-800">{account?.acc_fname || 'User'}</p>
                                <p className="uppercase tracking-wider">
                                    DEP {departmentKey} {account?.branch_name && `| สาขา ${account.branch_name}`}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-semibold text-zinc-700"
                            >
                                <TbLogout size={12} />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;

