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
  const tabs = [
    { id: 'overview', label: 'Overview', desc: 'หน้าปัดและประวัติการล็อกอิน', icon: LayoutDashboard, show: true },
    { id: 'users', label: 'Users', desc: 'จัดการผู้ใช้งาน', icon: Users, show: true },
    { id: 'templates', label: 'Templates', desc: 'จัดการเทมเพลต', icon: FileText, show: true },
    { id: 'intra-sync', label: 'Intra Sync', desc: 'ดึงข้อมูลพนักงาน', icon: Database, show: true },
    { id: 'roles', label: 'Roles', desc: 'กลุ่มบทบาทสิทธิ์', icon: Shield, show: true },
    { id: 'companies', label: 'Companies', desc: 'จัดการบริษัท', icon: Building2, show: true },
    { id: 'menus', label: 'Menus', desc: 'จัดการหน้าจอเมนู', icon: Box, show: canAccessDevopsTabs },
    { id: 'actions', label: 'Actions', desc: 'จัดการประเภทสิทธิ์', icon: Activity, show: canAccessDevopsTabs },
    { id: 'matrix', label: 'Matrix', desc: 'ตารางสิทธิ์แบบละเอียด', icon: Grid, show: canAccessDevopsTabs },
  ].filter((t) => t.show);

  return (
    <aside className="w-full h-full flex flex-col gap-1">
      <div className="mb-6 px-4 py-2 border-b border-slate-100 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold shadow-md">
          <Shield className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-extrabold tracking-tight text-slate-800">
            RBAC System
          </h2>
          <p className="text-[10px] text-slate-400 font-medium">Security Control</p>
        </div>
      </div>

      <div className="px-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3 ml-2">Main Menu</p>
        <nav className="flex flex-col gap-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group relative flex items-center gap-3 rounded-xl p-3 w-full text-left transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-500 shadow-[0_4px_10px_rgba(249,115,22,0.3)]'
                    : 'bg-transparent hover:bg-slate-50'
                }`}
              >
                <div className={`transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary-500'
                }`}>
                  <Icon size={18} strokeWidth={2} />
                </div>
                
                <div className="flex-1">
                  <p
                    className={`text-xs font-bold transition-colors ${
                      isActive ? 'text-white' : 'text-slate-600 group-hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
