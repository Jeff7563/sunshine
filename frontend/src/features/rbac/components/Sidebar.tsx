import { Users, Shield, Box, Grid, Activity, Database, Building2, LayoutDashboard, FileText } from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  canAccessDevopsTabs,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  canAccessDevopsTabs: boolean;
}) {
  const mainTabs = [
    { id: 'overview',    label: 'ภาพรวม',        desc: 'Dashboard & ประวัติ',       icon: LayoutDashboard },
    { id: 'users',       label: 'ผู้ใช้งาน',       desc: 'จัดการบัญชีผู้ใช้',          icon: Users },
    { id: 'roles',       label: 'กลุ่มสิทธิ์',      desc: 'Role & Permission',         icon: Shield },
    { id: 'templates',   label: 'เทมเพลต',         desc: 'Template Permission',       icon: FileText },
    { id: 'companies',   label: 'บริษัท',           desc: 'จัดการบริษัทในระบบ',         icon: Building2 },
    { id: 'intra-sync',  label: 'Intra Users',     desc: 'ซิงค์ข้อมูลพนักงาน',          icon: Database },
  ];

  const devTabs = [
    { id: 'menus',   label: 'Menus',   desc: 'จัดการเมนูและ Module', icon: Box },
    { id: 'actions', label: 'Actions', desc: 'ประเภท Permission',    icon: Activity },
    { id: 'matrix',  label: 'Matrix',  desc: 'ตารางสิทธิ์',           icon: Grid },
  ];

  const NavItem = ({ tab }: { tab: typeof mainTabs[0] }) => {
    const isActive = activeTab === tab.id;
    const Icon = tab.icon;
    return (
      <button
        onClick={() => setActiveTab(tab.id)}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
          isActive ? 'bg-primary-500 shadow-sm' : 'hover:bg-slate-50'
        }`}
      >
        <div className={`shrink-0 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary-500'}`}>
          <Icon size={17} strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-bold leading-none ${isActive ? 'text-white' : 'text-slate-700'}`}>{tab.label}</p>
          <p className={`mt-0.5 text-[10px] truncate ${isActive ? 'text-white/70' : 'text-slate-400'}`}>{tab.desc}</p>
        </div>
      </button>
    );
  };

  return (
    <aside className="flex h-full flex-col gap-1">
      {/* Brand */}
      <div className="mb-5 flex items-center gap-3 border-b border-slate-100 px-2 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white shadow">
          <Shield size={16} />
        </div>
        <div>
          <h2 className="text-sm font-extrabold tracking-tight text-slate-800">RBAC System</h2>
          <p className="text-[10px] font-medium text-slate-400">Security Control</p>
        </div>
      </div>

      {/* Main nav */}
      <div className="flex flex-col gap-0.5">
        <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">เมนูหลัก</p>
        {mainTabs.map((tab) => <NavItem key={tab.id} tab={tab} />)}
      </div>

      {/* Dev nav */}
      {canAccessDevopsTabs && (
        <div className="mt-4 flex flex-col gap-0.5">
          <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">DevOps</p>
          {devTabs.map((tab) => <NavItem key={tab.id} tab={tab} />)}
        </div>
      )}
    </aside>
  );
}
