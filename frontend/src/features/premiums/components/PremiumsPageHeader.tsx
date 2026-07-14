import type { IconType } from 'react-icons';
import { TbArrowLeft } from 'react-icons/tb';
import { PageHeader } from '@/components/layout';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { usePresence } from '@/regionAPI/presence/queries';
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

/**
 * Page header สำหรับหน้า list/dashboard ใน premiums
 * จัด layout ซ้ายให้ใกล้เคียง stock/receive: ปุ่มกลับ + เส้นแบ่ง + icon/title + presence
 */
export const PremiumsPageHeader = ({
  icon,
  title,
  breadcrumbs,
  onBack,
  children,
  noIconBorder,
}: PageHeaderProps) => (
  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between w-full">
    <div className="flex items-center gap-4 min-w-0">
      {onBack && (
        <>
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-all shrink-0 cursor-pointer"
            title="กลับ"
          >
            <TbArrowLeft size={16} />
          </button>
          <div className="h-5 w-px bg-gray-200 shrink-0" />
        </>
      )}
      <PageHeader
        icon={icon}
        title={title}
        breadcrumbs={breadcrumbs}
        noIconBorder={noIconBorder}
      />
    </div>
    <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
      <PresenceSlot />
      {children}
    </div>
  </div>
);

function PresenceSlot() {
  const { account } = useAuth();
  const currentUser = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim()
    : localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน';
  const pageKey = typeof window !== 'undefined' ? window.location.pathname : 'premiums';
  const { users } = usePresence(currentUser, pageKey);

  return (
    <div className="pr-1">
      <ActiveUserPresence
        users={users || []}
        myId={String(account?.acc_id || '')}
        myCode={account?.acc_user || ''}
      />
    </div>
  );
}
