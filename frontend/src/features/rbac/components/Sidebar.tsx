import { Users, Shield, Box, Grid, Activity, Database, Building2, LayoutDashboard, FileText, MoreHorizontal, KeyRound } from 'lucide-react';
import { useState } from 'react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  canAccessDevopsTabs,
  mobileOnly = false,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  canAccessDevopsTabs: boolean;
  mobileOnly?: boolean;
}) {
  const [showMore, setShowMore] = useState(false);

  const mainTabs = [
    { id: 'overview',   label: 'ภาพรวม',     desc: 'Dashboard & ประวัติ',  icon: LayoutDashboard },
    { id: 'users',      label: 'ผู้ใช้งาน',    desc: 'จัดการบัญชีผู้ใช้',     icon: Users },
    { id: 'roles',      label: 'กลุ่มสิทธิ์',   desc: 'Role & Permission',    icon: Shield },
    { id: 'templates',  label: 'เทมเพลต',      desc: 'Template Permission',  icon: FileText },
    { id: 'companies',  label: 'บริษัท',        desc: 'จัดการบริษัทในระบบ',    icon: Building2 },
    { id: 'intra-sync', label: 'Intra Users',  desc: 'ซิงค์ข้อมูลพนักงาน',     icon: Database },
  ];

  const devTabs = [
    { id: 'menus',   label: 'Menus',   desc: 'จัดการเมนูและ Module', icon: Box },
    { id: 'actions', label: 'Actions', desc: 'ประเภท Permission',    icon: Activity },
    { id: 'matrix',  label: 'Matrix',  desc: 'ตารางสิทธิ์',           icon: Grid },
    { id: 'company-license', label: 'บริษัทลิขสิทธิ์', desc: 'จัดการใบอนุญาตบริษัท', icon: KeyRound },
  ];

  // bottom nav shows first 4 main tabs + "more" button
  const bottomPrimary = mainTabs.slice(0, 4);
  const moreItems = [...mainTabs.slice(4), ...(canAccessDevopsTabs ? devTabs : [])];

  return (
    <>
      {/* ── Desktop sidebar ──────────────────────────────────────── */}
      <aside className={`${mobileOnly ? '!hidden' : 'hidden lg:flex'} h-full flex-col gap-1`}>
        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 px-2 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white shadow">
            <Shield size={16} />
          </div>
          <div>
            <h2 className="text-sm font-extrabold tracking-tight text-slate-800">RBAC System</h2>
            <p className="text-[10px] font-medium text-slate-400">Security Control</p>
          </div>
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">เมนูหลัก</p>
          {mainTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${isActive ? 'bg-primary-500 shadow-sm' : 'hover:bg-slate-50'}`}>
                <div className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary-500'}`}><Icon size={17} strokeWidth={2} /></div>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-bold leading-none ${isActive ? 'text-white' : 'text-slate-700'}`}>{tab.label}</p>
                  <p className={`mt-0.5 text-[10px] truncate ${isActive ? 'text-white/70' : 'text-slate-400'}`}>{tab.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {canAccessDevopsTabs && (
          <div className="mt-4 flex flex-col gap-0.5">
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">DevOps</p>
            {devTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${isActive ? 'bg-primary-500 shadow-sm' : 'hover:bg-slate-50'}`}>
                  <div className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary-500'}`}><Icon size={17} strokeWidth={2} /></div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-bold leading-none ${isActive ? 'text-white' : 'text-slate-700'}`}>{tab.label}</p>
                    <p className={`mt-0.5 text-[10px] truncate ${isActive ? 'text-white/70' : 'text-slate-400'}`}>{tab.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </aside>

      {/* ── Mobile top tab bar ───────────────────────────────────── */}
      <div className="lg:hidden w-full bg-white border-b border-zinc-200/80 relative">
        <div className="flex items-center overflow-x-auto scrollbar-hide px-2">
          {bottomPrimary.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => { setActiveTab(tab.id); setShowMore(false); }}
                className="flex flex-col items-center gap-1 px-4 py-3 relative shrink-0 transition-colors">
                <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8}
                  className={isActive ? 'text-primary-600' : 'text-zinc-400'} />
                <span className={`text-[9px] font-bold leading-none whitespace-nowrap ${isActive ? 'text-primary-600' : 'text-zinc-400'}`}>
                  {tab.label}
                </span>
                {isActive && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-primary-600" />}
              </button>
            );
          })}

          {moreItems.length > 0 && (
            <button onClick={() => setShowMore(!showMore)}
              className="flex flex-col items-center gap-1 px-4 py-3 relative shrink-0 transition-colors">
              <MoreHorizontal size={18} strokeWidth={showMore ? 2.5 : 1.8}
                className={showMore ? 'text-primary-600' : 'text-zinc-400'} />
              <span className={`text-[9px] font-bold leading-none ${showMore ? 'text-primary-600' : 'text-zinc-400'}`}>เพิ่มเติม</span>
              {showMore && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-primary-600" />}
            </button>
          )}
        </div>

        {/* More dropdown — ต่อจาก tab bar */}
        {showMore && (
          <>
            <div className="fixed inset-0 z-[48]" onClick={() => setShowMore(false)} />
            <div className="absolute top-full left-0 right-0 z-[49] bg-white border-b border-zinc-200 shadow-lg">
              <div className="grid grid-cols-4 px-3 py-3 gap-1">
                {moreItems.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button key={tab.id} onClick={() => { setActiveTab(tab.id); setShowMore(false); }}
                      className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-xl transition-colors">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isActive ? 'bg-primary-500' : 'bg-zinc-100'}`}>
                        <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8}
                          className={isActive ? 'text-white' : 'text-zinc-500'} />
                      </div>
                      <span className={`text-[9px] font-bold text-center leading-tight ${isActive ? 'text-primary-600' : 'text-zinc-500'}`}>
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
