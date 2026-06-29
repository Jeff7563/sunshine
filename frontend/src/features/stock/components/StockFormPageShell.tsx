import type { ReactNode } from 'react';
import { LineTabs } from '@/components/navigation/LineTabs';

export type StockFormTab = {
  id: string;
  label: string;
  badge?: number | string;
};

interface StockFormPageShellProps {
  tabs: StockFormTab[];
  activeTab: string;
  onTabChange: (id: string) => void;
  toolbar?: ReactNode;
  banner?: ReactNode;
  children: ReactNode;
}

/** White form card with LineTabs + optional context toolbar — matches /stock/receive layout */
const StockFormPageShell = ({
  tabs,
  activeTab,
  onTabChange,
  toolbar,
  banner,
  children,
}: StockFormPageShellProps) => (
  <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
    <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
      <div className="flex-1 min-w-0">
        <LineTabs
          tabs={tabs.map((t) => ({
            id: t.id,
            label: t.label,
            badge: t.badge,
          }))}
          activeTab={activeTab}
          onChange={onTabChange}
          className="!z-10 !static !border-none !px-0 !pt-0"
        />
      </div>
      {toolbar ? (
        <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
          {toolbar}
        </div>
      ) : null}
    </div>

    <div className="p-4">
      {banner}
      <div className="min-h-[500px]">{children}</div>
    </div>
  </div>
);

export default StockFormPageShell;
