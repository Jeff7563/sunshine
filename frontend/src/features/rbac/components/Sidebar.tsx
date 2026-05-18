import { Users, ShieldAlert, FolderTree, Play, LayoutGrid, Grid3X3 } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const tabs = [
    { id: 'users', label: 'USERS', icon: Users, desc: 'บัญชีและการจัดกลุ่ม' },
    { id: 'roles', label: 'ROLES', icon: ShieldAlert, desc: 'กลุ่มบทบาทสิทธิ์' },
    { id: 'modules', label: 'MODULES', icon: LayoutGrid, desc: 'โมดูลหลักของระบบ' },
    { id: 'resources', label: 'RESOURCES', icon: FolderTree, desc: 'โครงสร้างต้นไม้ย่อย' },
    { id: 'actions', label: 'ACTIONS', icon: Play, desc: 'คำสั่งและการกระทำ' },
    { id: 'matrix', label: 'MATRIX', icon: Grid3X3, desc: 'ตารางสิทธิ์แบบสองมิติ' },
  ];

  return (
    <aside className="w-full md:w-64 shrink-0 flex flex-col gap-3">
      <div className="rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm">
        <p className="px-2 pb-2 text-[10px] font-black uppercase tracking-[0.18em] text-zinc-500">RBAC Workspace</p>
        <div className="flex flex-col gap-2">
          {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-3 transition-all text-left group ${
              isActive 
                ? 'bg-zinc-950 border-zinc-950 text-white font-bold shadow-[0_10px_24px_rgba(24,24,27,0.22)]' 
                : 'bg-zinc-50/70 border-zinc-200 hover:border-zinc-400 text-zinc-650 hover:text-zinc-950'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-700'}`} />
              <div>
                <p className="text-xs font-bold tracking-wider uppercase leading-none">{tab.label}</p>
                <p className={`text-[9px] mt-1 ${isActive ? 'text-zinc-400' : 'text-zinc-450'}`}>{tab.desc}</p>
              </div>
            </div>
            {isActive && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
          </button>
        );
          })}
        </div>
      </div>
    </aside>
  );
}
