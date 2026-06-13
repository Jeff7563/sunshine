import { Users, ShieldAlert, FolderTree, Play, LayoutGrid, Grid3X3 } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  canAccessDevopsTabs: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, canAccessDevopsTabs }: SidebarProps) {
  const tabs = [
    { id: 'users', label: 'USERS', icon: Users, desc: 'บัญชีและการจัดกลุ่ม' },
    { id: 'roles', label: 'ROLES', icon: ShieldAlert, desc: 'กลุ่มบทบาทสิทธิ์' },
    { id: 'modules', label: 'MODULES', icon: LayoutGrid, desc: 'โมดูลหลักของระบบ', devopsOnly: true },
    { id: 'resources', label: 'RESOURCES', icon: FolderTree, desc: 'โครงสร้างต้นไม้ย่อย', devopsOnly: true },
    { id: 'actions', label: 'ACTIONS', icon: Play, desc: 'คำสั่งและการกระทำ', devopsOnly: true },
    { id: 'matrix', label: 'MATRIX', icon: Grid3X3, desc: 'ตารางสิทธิ์แบบสองมิติ' },
  ];

  const visibleTabs = tabs.filter((tab) => !tab.devopsOnly || canAccessDevopsTabs);

  return (
    <aside className="w-full shrink-0 lg:sticky lg:top-24">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-600">RBAC Workspace</p>
          <p className="mt-1 text-[11px] text-slate-500">Control panel สำหรับสิทธิ์และโครงสร้าง</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-primary-700">
              Live
            </span>
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-600">
              Access Studio
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-2 p-3">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between rounded-lg border px-3 py-3 transition-all text-left group ${
                  isActive
                    ? 'border-primary-500 bg-primary-500 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.16em] uppercase leading-none">{tab.label}</p>
                    <p className={`text-[9px] mt-1 ${isActive ? 'text-slate-200' : 'text-slate-500'}`}>{tab.desc}</p>
                  </div>
                </div>
                {isActive ? (
                  <div className="h-2.5 w-2.5 rounded-full bg-white" />
                ) : (
                  <div className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
