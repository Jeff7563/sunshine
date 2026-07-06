import { TbCrown, TbTrendingUp, TbTrendingDown, TbBuildingStore, TbUser, TbBox, TbUsers } from 'react-icons/tb';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import type {
  CeoKpi,
  CeoSalesTrendPoint,
  CeoBranchRank,
  CeoEmployeeRank,
  CeoTopProduct,
  CeoTopCustomer,
} from '@/regionAPI/ceo/types';

const KPIS: CeoKpi[] = [];
const SALES_TREND: CeoSalesTrendPoint[] = [];
const BRANCH_RANKS: CeoBranchRank[] = [];
const EMPLOYEE_RANKS: CeoEmployeeRank[] = [];
const TOP_PRODUCTS: CeoTopProduct[] = [];
const TOP_CUSTOMERS: CeoTopCustomer[] = [];

const fmtBaht = (n: number) =>
  new Intl.NumberFormat('th-TH', { maximumFractionDigits: 0 }).format(n);

const fmtCompact = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
};

const KpiCard = ({ kpi }: { kpi: CeoKpi }) => {
  const up = kpi.changePct >= 0;
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
      <BodyText as="span" className="text-sm font-medium text-slate-500">
        {kpi.label}
      </BodyText>
      <BodyText as="span" className="text-2xl font-bold text-slate-800">
        {fmtBaht(kpi.value)}{' '}
        <BodyText as="span" className="text-base font-medium text-slate-400">
          {kpi.unit}
        </BodyText>
      </BodyText>
      <BodyText
        as="span"
        className={`flex items-center gap-1 text-sm font-semibold ${up ? 'text-emerald-600' : 'text-rose-600'}`}
      >
        {up ? <TbTrendingUp size={16} /> : <TbTrendingDown size={16} />}
        {up ? '+' : ''}{kpi.changePct}% <span className="font-normal text-slate-400">เทียบเดือนก่อน</span>
      </BodyText>
    </div>
  );
};

const Panel = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
    <BodyText as="h2" className="flex items-center gap-2 text-base font-bold text-slate-700">
      <BodyText as="span" className="rounded-lg bg-primary-100 p-1.5 text-primary-600">
        {icon}
      </BodyText>
      {title}
    </BodyText>
    {children}
  </div>
);

const RankRow = ({
  rank,
  primary,
  secondary,
  value,
}: {
  rank: number;
  primary: string;
  secondary?: string;
  value: string;
}) => {
  const medal = rank === 1 ? 'bg-amber-100 text-amber-700' : rank === 2 ? 'bg-slate-200 text-slate-600' : rank === 3 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500';
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 last:border-0">
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${medal}`}>
        {rank}
      </span>
      <div className="min-w-0 flex-1">
        <BodyText as="p" className="truncate text-sm font-semibold text-slate-700">{primary}</BodyText>
        {secondary && <BodyText as="p" className="truncate text-xs text-slate-400">{secondary}</BodyText>}
      </div>
      <BodyText as="span" className="shrink-0 text-sm font-bold text-slate-700">{value}</BodyText>
    </div>
  );
};

const CeoDashboardPage = () => {
  return (
    <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
        <div>
          <SectionTitle as="h1" className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-800">
            <BodyText as="span" className="rounded-lg bg-primary-100 p-1.5 text-primary-600">
              <TbCrown size={22} />
            </BodyText>
            ภาพรวมผู้บริหาร (CEO)
          </SectionTitle>
          <BodyText as="p" className="mt-1 text-sm font-medium text-slate-500">
            สรุปผลประกอบการและตัวชี้วัดสำคัญขององค์กร
          </BodyText>
        </div>
      </div>

      {/* 1. KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((kpi) => (
          <KpiCard key={kpi.key} kpi={kpi} />
        ))}
      </div>

      {/* 2. Sales trend chart */}
      <Panel title="ยอดขายและแนวโน้มรายเดือน" icon={<TbTrendingUp size={18} />}>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={SALES_TREND} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={fmtCompact} tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} width={48} />
              <Tooltip
                formatter={(v) => `${fmtBaht(Number(v))} บาท`}
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
              />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <Area type="monotone" dataKey="sales" name="ยอดขาย" stroke="#6366f1" strokeWidth={2.5} fill="url(#salesFill)" />
              <Line type="monotone" dataKey="target" name="เป้า" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 4" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      {/* 3. Rankings: branch + employee */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="อันดับสาขา" icon={<TbBuildingStore size={18} />}>
          <div>
            {BRANCH_RANKS.map((b) => (
              <RankRow
                key={b.rank}
                rank={b.rank}
                primary={b.branch_name}
                secondary={`บรรลุเป้า ${b.achievementPct}%`}
                value={`${fmtBaht(b.sales)} ฿`}
              />
            ))}
          </div>
        </Panel>

        <Panel title="อันดับพนักงานขาย" icon={<TbUser size={18} />}>
          <div>
            {EMPLOYEE_RANKS.map((e) => (
              <RankRow
                key={e.rank}
                rank={e.rank}
                primary={e.employee_name}
                secondary={`${e.branch_name} · ${e.deals} ดีล`}
                value={`${fmtBaht(e.sales)} ฿`}
              />
            ))}
          </div>
        </Panel>
      </div>

      {/* 4. Top products + customers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="สินค้าขายดี (Top 5)" icon={<TbBox size={18} />}>
          <div>
            {TOP_PRODUCTS.map((p) => (
              <RankRow
                key={p.rank}
                rank={p.rank}
                primary={p.product_name}
                secondary={`${fmtBaht(p.qty)} ชิ้น`}
                value={`${fmtBaht(p.sales)} ฿`}
              />
            ))}
          </div>
        </Panel>

        <Panel title="ลูกค้ารายใหญ่ (Top 5)" icon={<TbUsers size={18} />}>
          <div>
            {TOP_CUSTOMERS.map((c) => (
              <RankRow
                key={c.rank}
                rank={c.rank}
                primary={c.customer_name}
                secondary={`${c.orders} ออเดอร์`}
                value={`${fmtBaht(c.sales)} ฿`}
              />
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
};

export default CeoDashboardPage;
