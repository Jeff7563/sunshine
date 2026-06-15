import { SectionTitle } from '@/components';
import type { ReactNode } from 'react';

type PermissionCardProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export const PermissionCard = ({ title, description, children }: PermissionCardProps) => (
  <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
    <header className="border-b border-slate-200 bg-slate-50 px-4 py-3">
      <SectionTitle as="h3" className="text-sm font-semibold text-slate-900">{title}</SectionTitle>
      <p className="mt-1 text-xs text-slate-600">{description}</p>
    </header>
    <div className="p-3">{children}</div>
  </section>
);
