import type { IconType } from 'react-icons';
import { TbArrowLeft } from 'react-icons/tb';

import PageHeader from '@/components/PageHeader';

interface BreadcrumbItem {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

interface PageHeaderProps {
  icon: IconType;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  onBack?: () => void;
  children?: React.ReactNode;
}

export const PremiumsPageHeader = ({ icon, title, breadcrumbs, onBack, children }: PageHeaderProps) => (
  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <PageHeader 
        icon={icon} 
        title={title} 
        breadcrumbs={breadcrumbs} 
        onBack={onBack} 
    />
    {children && (
      <div className="flex items-center gap-3">
        {children}
      </div>
    )}
  </div>
);
