import { PageTitle, SectionTitle } from '@/components';
import React from 'react';
import { TbRefresh } from 'react-icons/tb';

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
}) => {

  return (
    <div className="space-y-6 p-8">
      <header className="flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary-600">{categoryLabel}</p>
          <PageTitle className="mt-2 text-3xl font-bold text-gray-950">{title}</PageTitle>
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
              className="inline-flex items-center gap-2 rounded-2xl bg-primary-500 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-primary-500/20 transition hover:bg-primary-600"
            >
              <actionButton.icon className="h-5 w-5" />
              {actionButton.label}
            </button>
          )}
        </div>
      </header>

      {summaryCards && (
        <section aria-labelledby="sub-dashboard-summary-heading" className="space-y-6">
          <SectionTitle id="sub-dashboard-summary-heading" className="sr-only">{title} summary</SectionTitle>
          <div aria-live="polite" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards}
          </div>
        </section>
      )}

      <div className="flex flex-col gap-6">
        {filterPanel}
        <div className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
};
