import { SectionTitle } from '@/components';
import { TbApi, TbKey, TbRoute, TbUsers } from 'react-icons/tb';
import type { RbacApiTab } from '../../types/rbacApi.types';

type RbacApiOverviewProps = {
  stats: {
    roles: number;
    permissions: number;
    users: number;
    routePolicies: number;
    activePolicies: number;
  };
  backendUrl: string;
  isConnected: boolean | null;
  onNavigate: (tab: RbacApiTab) => void;
};

const statCards = [
  { key: 'routes' as const, label: 'Route Policies', icon: TbRoute, statKey: 'routePolicies' as const, accent: 'text-primary-600 bg-primary-50' },
  { key: 'permissions' as const, label: 'Permissions', icon: TbKey, statKey: 'permissions' as const, accent: 'text-violet-600 bg-violet-50' },
  { key: 'users' as const, label: 'Users', icon: TbUsers, statKey: 'users' as const, accent: 'text-sky-600 bg-sky-50' },
  { key: 'routes' as const, label: 'Active Policies', icon: TbApi, statKey: 'activePolicies' as const, accent: 'text-primary-600 bg-primary-50' },
];

export const RbacApiOverview = ({ stats, backendUrl, isConnected, onNavigate }: RbacApiOverviewProps) => (
  <div className="space-y-4">
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-5 text-white shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary-300">RBAC API Workspace</p>
      <SectionTitle className="mt-1 text-xl font-semibold">จัดการ API + สิทธิ์จาก UI</SectionTitle>
      <p className="mt-2 max-w-2xl text-sm text-slate-300">
        เพิ่ม Route Policy ผูก endpoint กับ permission, สร้าง permission ใหม่, ผูก role ให้ user และทดสอบสิทธิ์ — ไม่ต้องยิง Postman เอง
      </p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-white/10 px-3 py-1">
          Backend: {backendUrl || '—'}
        </span>
        <span
          className={
            isConnected === null
              ? 'rounded-full bg-white/10 px-3 py-1'
              : isConnected
                ? 'rounded-full bg-primary-500/20 px-3 py-1 text-primary-200'
                : 'rounded-full bg-red-500/20 px-3 py-1 text-red-200'
          }
        >
          {isConnected === null ? 'กำลังตรวจสอบ...' : isConnected ? '● เชื่อมต่อได้' : '● เชื่อมต่อไม่ได้'}
        </span>
        <span className="rounded-full bg-white/10 px-3 py-1">{stats.roles} roles</span>
      </div>
    </div>

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {statCards.map((card, index) => {
        const Icon = card.icon;
        const value = stats[card.statKey];
        return (
          <button
            key={`${card.label}-${index}`}
            type="button"
            onClick={() => onNavigate(card.key)}
            className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-primary-200 hover:shadow-md"
          >
            <div className={`mb-3 inline-flex rounded-xl p-2 ${card.accent}`}>
              <Icon size={20} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-600">{card.label}</p>
          </button>
        );
      })}
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <SectionTitle as="h3" className="text-sm font-semibold text-slate-900">ขั้นตอนเพิ่ม RBAC API ใหม่</SectionTitle>
      <ol className="mt-3 space-y-2 text-sm text-slate-700">
        <li className="flex gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">1</span>
          <span>สร้าง <strong>Permission</strong> (ถ้ายังไม่มี) — แท็บ Permissions</span>
        </li>
        <li className="flex gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">2</span>
          <span>เพิ่ม <strong>Route Policy</strong> ผูก path + method กับ permission — แท็บ Route Policies</span>
        </li>
        <li className="flex gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">3</span>
          <span>ให้ role/user ได้สิทธิ์ — แท็บ ผู้ใช้ & Role หรือหน้า ผู้ใช้และสิทธิ์</span>
        </li>
        <li className="flex gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">4</span>
          <span>ทดสอบด้วย <strong>Check Permission</strong></span>
        </li>
      </ol>
    </div>
  </div>
);
