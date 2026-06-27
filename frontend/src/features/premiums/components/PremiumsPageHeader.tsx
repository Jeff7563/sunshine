import type { IconType } from 'react-icons';
import { PageHeader } from '@/components/layout';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePresence } from '@/regionAPI/presence/hook';
import ActiveUserPresence from '@/components/data-display/ActiveUserPresence';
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
  noIconBorder?: boolean;
}

export const PremiumsPageHeader = ({ icon, title, breadcrumbs, onBack, children, noIconBorder }: PageHeaderProps) => (
  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
    <PageHeader
      icon={icon}
      title={title}
      breadcrumbs={breadcrumbs}
      onBack={onBack}
      noIconBorder={noIconBorder}
    />
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      {/* Active presence for the current page */}
      <PresenceSlot />
      {children}
    </div>
  </div>
);

function PresenceSlot() {
  const { account } = useAuth();
  const currentUser = account ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() : (localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน');
  const pageKey = typeof window !== 'undefined' ? window.location.pathname : 'premiums';
  const { users } = usePresence(currentUser, pageKey);

  if (!users || users.length === 0) return null;

  return <ActiveUserPresence users={users} myId={String(account?.acc_id || '')} myCode={account?.acc_user || ''} />;
}
