import React, { useState } from 'react';
import { TbRefresh, TbChevronLeft, TbChevronRight } from 'react-icons/tb';

interface SalesSubDashboardTemplateProps {
  title: string;
  subtitle: string;
  categoryLabel?: string;
  onRefresh?: () => void;
  summaryCards?: React.ReactNode;
  filterPanel?: React.ReactNode;
  actionButton?: {
    label: string;
    icon: React.ElementType;
    onClick: () => void;
  };
  children: React.ReactNode;
  filtersOpenDefault?: boolean;
}

export const SalesSubDashboardTemplate: React.FC<SalesSubDashboardTemplateProps> = ({
  title,
  subtitle,
  categoryLabel = 'Sales Dashboard',
  onRefresh,
  summaryCards,
  filterPanel,
  actionButton,
  children,
  filtersOpenDefault = true,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(filtersOpenDefault);

  const FilterToggleIcon = ({ size = 22 }: { size?: number }) => (
    <button
      type="button"
      onClick={() => setFiltersOpen((prev) => !prev)}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
      aria-label={filtersOpen ? 'ปิดแผงตัวกรอง' : 'เปิดแผงตัวกรอง'}
    >
      {filtersOpen ? <TbChevronLeft size={size} /> : <TbChevronRight size={size} />}
    </button>
  );

  return (
    <div className="space-y-6 p-8">
      <header className="flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-orange-600">{categoryLabel}</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-950">{title}</h1>
          <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {onRefresh && (
            <button
              type="button"
              aria-label="Refresh dashboard data"
              onClick={onRefresh}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200 transition hover:bg-gray-50"
            >
              <TbRefresh className="h-4 w-4" />
              Refresh
            </button>
          )}
          {actionButton && (
            <button
              type="button"
              onClick={actionButton.onClick}
              className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-orange-600"
            >
              <actionButton.icon className="h-5 w-5" />
              {actionButton.label}
            </button>
          )}
        </div>
      </header>

      {summaryCards && (
        <section aria-labelledby="sub-dashboard-summary-heading" className="space-y-6">
          <h2 id="sub-dashboard-summary-heading" className="sr-only">{title} summary</h2>
          <div aria-live="polite" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards}
          </div>
        </section>
      )}

      <div className={`grid gap-6 items-start ${filterPanel ? 'xl:grid-cols-[auto_minmax(0,1fr)]' : 'grid-cols-1'}`}>
        {filterPanel && React.isValidElement(filterPanel) 
          ? React.cloneElement(filterPanel as React.ReactElement<any>, { isOpen: filtersOpen }) 
          : filterPanel}

        <div className="space-y-6">
          {/* We pass the FilterToggleIcon to the child if it needs to render it in its header */}
          {React.Children.map(children, child => {
             if (React.isValidElement(child) && filterPanel) {
                // This is a bit hacky, but allows injecting the toggle icon into DashboardMainTable
                return React.cloneElement(child as React.ReactElement<any>, { 
                  icon: child.props.icon || FilterToggleIcon 
                });
             }
             return child;
          })}
        </div>
      </div>
    </div>
  );
};
