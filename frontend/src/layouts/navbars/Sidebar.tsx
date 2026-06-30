import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { TbChevronRight, TbLayoutGrid, TbLogout, TbDots } from 'react-icons/tb';
import * as LucideIcons from 'lucide-react';
import { useModule } from '@/regionAPI/hooks/useModule';
import { healthAPI } from '../../regionAPI/health';
import { getSafeStorageItem } from '@/utils/theme';
import { Drawer } from 'vaul';

interface SidebarProps {
    account: any;
    handleLogout: () => void;
}

const Sidebar = ({ account, handleLogout }: SidebarProps) => {
    const { modules, roleCodes } = useModule();
    const location = useLocation();
    const [activeDropdown, setActiveDropdown] = useState<number | string | null>(null);
    const [dropdownPosition, setDropdownPosition] = useState<'top' | 'bottom'>('top');
    const [dropdownRect, setDropdownRect] = useState<{ top: number, bottom: number }>({ top: 0, bottom: 0 });
    const [dbConnected, setDbConnected] = useState<boolean>(true);
    const [showMobileMore, setShowMobileMore] = useState(false);

    // ตรวจสอบสถานะการเชื่อมต่อกับ database / backend API
    useEffect(() => {
        const checkConnection = async () => {
            try {
                // เรียกใช้ healthAPI ที่เป็นมาตรฐานของโปรเจกต์
                const data = await healthAPI.getDbHealth();
                
                // ตรวจสอบว่า Backend ตอบกลับมาและฐานข้อมูล Postgres (หลัก) ใช้งานได้
                setDbConnected(!!(data && data.postgres));
            } catch (e) {
                setDbConnected(false);
            }
        };

        checkConnection();
        const interval = setInterval(checkConnection, 15000);
        return () => clearInterval(interval);
    }, []);

    const departmentKey = account?.department_key || account?.dep_key || account?.dep_id || '-';
    const displayRoleCodes = (Array.isArray(roleCodes) ? roleCodes : [])
        .map((code) => String(code).trim().toUpperCase())
        .filter(Boolean);
    const safeModules = Array.isArray(modules) ? modules : [];

    const renderSplitTitle = (title: string) => {
        if (!title) return null;
        return <span>{title}</span>;
    };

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
        const isPathMatch = (path: string) => {
            if (!path) return false;
            if (path === '/') return location.pathname === '/';
            return location.pathname === path || location.pathname.startsWith(`${path}/`);
        };

        return isPathMatch(menu.path) ||
            (menu.children && menu.children.some((child: any) => isPathMatch(child.path)));
    };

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
        <>
            {/* ── Mobile bottom navbar ───────────────────────────── */}
            <nav className="lg:hidden fixed bottom-0 inset-x-0 z-navbar bg-white/95 backdrop-blur-xl border-t border-zinc-200/60 safe-area-pb">
                <div className="flex items-center justify-around h-16 px-4">
                    {safeModules.slice(0, 3).map((module: any) => {
                        const moduleId = module.id ?? module.code ?? module.name;
                        const isActive = isMenuActive(module);
                        const IconComp = module.icon && (LucideIcons as any)[module.icon] ? (LucideIcons as any)[module.icon] : TbLayoutGrid;
                        const target = module.path || getNavChildren(module)[0]?.path || '/dashboard';
                        return (
                            <Link key={moduleId} to={target} onClick={() => setShowMobileMore(false)}
                                className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors relative ${isActive ? 'text-primary-600' : 'text-zinc-400'}`}>
                                <IconComp className="h-5 w-5" strokeWidth={isActive ? 2.5 : 1.8} />
                                <span className="text-[9px] font-bold leading-none truncate max-w-[52px] text-center">{module.name}</span>
                                {isActive && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-primary-500" />}
                            </Link>
                        );
                    })}
                    <button onClick={() => setShowMobileMore(!showMobileMore)}
                        className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors ${showMobileMore ? 'text-primary-600' : 'text-zinc-400'}`}>
                        <TbDots className="h-5 w-5" />
                        <span className="text-[9px] font-bold leading-none">เพิ่มเติม</span>
                    </button>
                </div>
            </nav>

            {/* Mobile full-screen menu sheet — vaul */}
            <Drawer.Root open={showMobileMore} onOpenChange={setShowMobileMore} handleOnly modal={false}>
                <Drawer.Portal>
                    <Drawer.Overlay className="fixed inset-0 z-sheet bg-black/50 backdrop-blur-sm" />
                    <Drawer.Content className="fixed bottom-0 inset-x-0 z-sheet-content bg-white rounded-t-3xl shadow-2xl outline-none flex flex-col" style={{ maxHeight: '85dvh' }}>
                        <Drawer.Handle className="mx-auto mt-3 mb-1 h-1 w-12 rounded-full bg-zinc-200 shrink-0" />

                        {/* user card */}
                        <div className="mx-4 mt-2 mb-4 flex items-center gap-3 bg-zinc-50 rounded-2xl px-4 py-3">
                            <div className="h-11 w-11 rounded-2xl flex items-center justify-center text-base font-black text-white shrink-0 shadow-sm"
                                style={{ backgroundColor: 'var(--color-primary-500)' }}>
                                {String(account?.acc_fname || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-zinc-800 truncate">{account?.acc_fname || 'User'}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">DEP {departmentKey}</span>
                                    <span className="h-3 w-px bg-zinc-300" />
                                    {displayRoleCodes.slice(0, 1).map((code) => (
                                        <span key={code} className="text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wide text-white"
                                            style={{ backgroundColor: 'var(--color-primary-500)' }}>
                                            {code}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <button onClick={() => { setShowMobileMore(false); handleLogout(); }}
                                className="flex items-center gap-1.5 text-xs font-bold text-red-500 bg-red-50 px-3 py-2 rounded-xl shrink-0 active:bg-red-100 transition-colors">
                                <TbLogout className="h-4 w-4" />
                                ออก
                            </button>
                        </div>

                        {/* module grid — scrollable */}
                        <div className="overflow-y-auto px-4 pb-8" style={{ maxHeight: 'calc(85dvh - 130px)' }}>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 px-1">เมนูทั้งหมด</p>
                            <div className="grid grid-cols-3 gap-3">
                                {safeModules.map((module: any) => {
                                    const moduleId = module.id ?? module.code ?? module.name;
                                    const isActive = isMenuActive(module);
                                    const IconComp = module.icon && (LucideIcons as any)[module.icon]
                                        ? (LucideIcons as any)[module.icon]
                                        : TbLayoutGrid;
                                    const target = module.path || getNavChildren(module)[0]?.path || '/dashboard';
                                    return (
                                        <Link key={moduleId} to={target} onClick={() => setShowMobileMore(false)}
                                            className={`flex flex-col items-center gap-2.5 rounded-2xl p-4 transition-all active:scale-95 ${
                                                isActive
                                                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                                                    : 'bg-zinc-50 text-zinc-700 active:bg-zinc-100'
                                            }`}>
                                            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                                                isActive ? 'bg-white/20' : 'bg-white shadow-sm'
                                            }`}>
                                                <IconComp className={`h-5 w-5 ${isActive ? 'text-white' : 'text-primary-600'}`} />
                                            </div>
                                            <span className={`text-[11px] font-bold leading-tight text-center line-clamp-2 ${
                                                isActive ? 'text-white' : 'text-zinc-700'
                                            }`}>{module.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </Drawer.Content>
                </Drawer.Portal>
            </Drawer.Root>

            {/* ── Desktop sidebar ────────────────────────────────── */}
            <nav
                className="hidden lg:flex fixed left-0 top-0 h-screen z-navbar flex-col bg-white border-r border-zinc-200/80 transition-all duration-300 ease-in-out w-[72px] hover:w-[280px] group shadow-xl"
            >
                {/* Logo Area */}
                <div className="h-16 relative flex items-center shrink-0 border-b border-zinc-200/80 px-3 overflow-hidden">
                    <Link to="/" className="relative w-full h-full flex items-center">
                        <div className="absolute top-1/2 -translate-y-1/2 left-0 transition-all duration-300 ease-in-out group-hover:left-[calc(100%-48px)] flex items-center justify-center w-[48px]">
                            {/* 
                              * NOTE สำหรับขึ้น Production:
                              * ดึง Logo URL และ Browser Title (ชื่อบริษัท) จาก localStorage ที่เก็บไว้หลัง Login สำเร็จ
                              * เพื่ออัปเดตแบรนด์และสไตล์ของบริษัทที่ผู้ใช้ล็อกอินอยู่ สามารถเปลี่ยนเป็นดึงจาก global Auth Context ได้ในอนาคต
                              */}
                            {getSafeStorageItem('logoUrl') ? (
                                <img 
                                    src={getSafeStorageItem('logoUrl')!} 
                                    alt="Logo" 
                                    className="h-9 w-9 object-contain transition-transform duration-300" 
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = '/branding/logos/default-logo.png';
                                    }}
                                />
                            ) : (
                                <div 
                                    className="h-9 w-9 text-primary-600 font-black text-2xl flex items-center justify-center shrink-0 transition-transform duration-300"
                                >
                                    {(getSafeStorageItem('browserTitle') || 'UIUKH').charAt(0)}
                                </div>
                            )}
                        </div>
                        <div className="absolute top-1/2 -translate-y-1/2 left-[48px] group-hover:left-0 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-in-out w-[200px] flex flex-col justify-center overflow-hidden">
                            <p className="text-[14px] tracking-wide font-extrabold uppercase text-zinc-900 leading-tight truncate">
                                {renderSplitTitle(getSafeStorageItem('browserTitle') || 'UIUKH')}
                            </p>
                            <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">CONTROL CENTER</p>
                        </div>
                    </Link>
                </div>

                {/* Nav Items */}
                <div className="flex-1 py-4 flex flex-col gap-1 px-3 overflow-y-auto overflow-x-hidden custom-scrollbar">
                    {safeModules.map((module: any) => {
                        const moduleId = module.id ?? module.code ?? module.name;
                        const navChildren = getNavChildren(module);
                        const isActive = isMenuActive(module);
                        const hasDropdown = navChildren.length > 0;
                        const isDropdownOpen = activeDropdown === moduleId;

                        const itemClassName = `flex items-center min-h-[44px] rounded-xl transition-all w-full ${
                            isActive
                                ? 'bg-primary-600/10 text-primary-600'
                                : 'text-zinc-600 hover:bg-primary-600/5 hover:text-primary-600'
                        }`;

                        return (
                            <div 
                                key={moduleId} 
                                className="relative flex flex-col"
                                onMouseEnter={(e) => {
                                    if (hasDropdown) {
                                        setActiveDropdown(moduleId);
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setDropdownRect({
                                            top: rect.top,
                                            bottom: window.innerHeight - rect.bottom
                                        });
                                        const spaceBelow = window.innerHeight - rect.top;
                                        if (spaceBelow < 400) {
                                            setDropdownPosition('bottom');
                                        } else {
                                            setDropdownPosition('top');
                                        }
                                    }
                                }}
                                onMouseLeave={() => {
                                    if (hasDropdown) setActiveDropdown(null);
                                }}
                            >
                                {hasDropdown ? (
                                    <div className={itemClassName}>
                                        <div className="flex items-center justify-center w-[48px] h-full shrink-0">
                                            {(() => {
                                                if (module.icon && (LucideIcons as any)[module.icon]) {
                                                    const IconComp = (LucideIcons as any)[module.icon];
                                                    return <IconComp className={`h-5 w-5 ${isActive ? 'text-primary-600' : 'text-zinc-400 group-hover/item:text-primary-600'}`} />;
                                                }
                                                return <TbLayoutGrid className={`h-5 w-5 ${isActive ? 'text-primary-600' : 'text-zinc-400 group-hover/item:text-primary-600'}`} />;
                                            })()}
                                        </div>
                                        <div className="flex-1 overflow-hidden min-w-0">
                                            <div className="w-[200px] flex items-center justify-between pr-3 py-1.5">
                                                <span className="text-[13px] font-bold whitespace-nowrap">
                                                    {module.name}
                                                </span>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    {renderPermissionBadges(module.permissions, true)}
                                                    <TbChevronRight className={`h-4 w-4 transition-transform ${isDropdownOpen ? 'translate-x-1 text-primary-600' : ''}`} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <Link to={module.path || '/dashboard'} className={itemClassName}>
                                        <div className="flex items-center justify-center w-[48px] h-full shrink-0">
                                            {(() => {
                                                if (module.icon && (LucideIcons as any)[module.icon]) {
                                                    const IconComp = (LucideIcons as any)[module.icon];
                                                    return <IconComp className={`h-5 w-5 ${isActive ? 'text-primary-600' : 'text-zinc-400 group-hover/item:text-primary-600'}`} />;
                                                }
                                                return <TbLayoutGrid className={`h-5 w-5 ${isActive ? 'text-primary-600' : 'text-zinc-400 group-hover/item:text-primary-600'}`} />;
                                            })()}
                                        </div>
                                        <div className="flex-1 overflow-hidden min-w-0">
                                            <div className="w-[200px] flex items-center justify-between pr-3 py-1.5">
                                                <span className="text-[13px] font-bold whitespace-nowrap">
                                                    {module.name}
                                                </span>
                                                <div className="flex items-center shrink-0">
                                                    {renderPermissionBadges(module.permissions, true)}
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                )}

                                {/* Floating Submenu using Portal to avoid clipping */}
                                {hasDropdown && isDropdownOpen && createPortal(
                                    <div 
                                        className={`fixed z-[1000] pl-2 w-max py-2 ${dropdownPosition === 'bottom' ? 'bottom-0' : 'top-0 -mt-2'}`}
                                        style={{
                                            left: '280px',
                                            ...(dropdownPosition === 'top' 
                                                ? { top: `${dropdownRect.top}px`, bottom: 'auto' } 
                                                : { bottom: `${dropdownRect.bottom}px`, top: 'auto' })
                                        }}
                                        onMouseEnter={() => setActiveDropdown(moduleId)}
                                        onMouseLeave={() => setActiveDropdown(null)}
                                    >
                                        <div 
                                            className="min-w-[200px] border border-zinc-200 bg-white/95 backdrop-blur-xl p-2 shadow-xl rounded-xl animate-in fade-in slide-in-from-left-2"
                                        >
                                            <div className="bg-white/95 backdrop-blur-xl z-10 -mt-2 -mx-2 px-4 py-2 mb-2 border-b border-zinc-100 rounded-t-xl">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                                                    {module.name}
                                                </p>
                                            </div>
                                            <div 
                                                className="grid gap-x-4 gap-y-1"
                                                style={{
                                                    gridTemplateRows: `repeat(${Math.ceil(navChildren.length / (navChildren.length > 16 ? 3 : (navChildren.length > 8 ? 2 : 1)))}, min-content)`,
                                                    gridAutoFlow: 'column'
                                                }}
                                            >
                                                {navChildren.map((child: any) => (
                                                    <Link
                                                        key={child.id ?? child.code ?? child.name}
                                                        to={child.path}
                                                        onClick={() => {
                                                            setActiveDropdown(null);
                                                        }}
                                                        className={`flex items-center justify-between gap-6 px-3 py-2 rounded-lg text-[12px] font-semibold transition-colors whitespace-nowrap ${
                                                            (location.pathname === child.path || location.pathname.startsWith(`${child.path}/`))
                                                                ? 'bg-primary-600/10 text-primary-600'
                                                                : 'text-zinc-600 hover:text-primary-600 hover:bg-primary-600/5'
                                                        }`}
                                                    >
                                                        <span>{child.name}</span>
                                                        <div className="shrink-0">
                                                            {renderPermissionBadges(child.permissions, true)}
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    </div>,
                                    document.body
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* User Profile / Logout */}
                <div className="p-3 border-t border-zinc-200/80 shrink-0">
                    <div className="flex items-center min-w-0 w-full">
                        <div className="w-[48px] flex items-center justify-center shrink-0">
                            <div 
                                className="h-10 w-10 shrink-0 rounded-full text-[color:var(--color-primary-text,#fff)] shadow-sm shadow-primary-600/20 text-[18px] font-extrabold flex items-center justify-center"
                                style={{ backgroundColor: 'var(--color-primary-500)' }}
                            >
                                {String(account?.acc_fname || 'U').charAt(0).toUpperCase()}
                            </div>
                        </div>
                        <div className="flex-1 overflow-hidden min-w-0">
                            <div className="w-[200px] flex flex-col justify-center">
                                <div className="text-[10px] text-zinc-500">
                                    <div className="flex items-center justify-between w-full">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <p className="font-semibold text-zinc-800 truncate">{account?.acc_fname || 'User'}</p>
                                            <div className="relative flex h-2 w-2 shrink-0 select-none" title={dbConnected ? "Database Connection: Online" : "Database Connection: Offline"}>
                                                {dbConnected ? (
                                                    <>
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        {displayRoleCodes.length > 0 && (
                                            <div className="flex items-center gap-1 shrink-0">
                                                {displayRoleCodes.slice(0, 2).map((code) => (
                                                    <span key={code} className="bg-primary-500 rounded px-2 py-0.5 text-[9px] font-bold uppercase text-[color:var(--color-primary-text,#fff)] tracking-wide shadow-sm shadow-primary-600/20">
                                                        {code}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <p className="uppercase tracking-wider mt-0.5">
                                        DEP {departmentKey} {account?.branch_name && `| สาขา ${account.branch_name}`}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-2 flex items-center h-10 w-full rounded-xl text-[12px] font-bold text-red-600 hover:bg-red-50 transition-all"
                    >
                        <div className="w-[48px] flex items-center justify-center h-full shrink-0">
                            <TbLogout className="h-[18px] w-[18px]" />
                        </div>
                        <div className="flex-1 overflow-hidden min-w-0">
                            <div className="w-[200px] text-left">
                                Logout
                            </div>
                        </div>
                    </button>
                </div>
            </nav>
        </>
    );
};

export default Sidebar;
