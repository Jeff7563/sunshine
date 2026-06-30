import type { IconType } from 'react-icons';
import { useNavigate } from 'react-router-dom';
import InquiryStickyFormHeader from './InquiryStickyFormHeader';

interface InquiryPageShellProps {
  title: string;
  icon: IconType;
  onSearch: () => void;
  onReset: () => void;
  loading?: boolean;
  searchLabel?: string;
  extraActions?: React.ReactNode;
  children: React.ReactNode;
}

const InquiryPageShell = ({
  title,
  icon,
  onSearch,
  onReset,
  loading,
  searchLabel,
  extraActions,
  children,
}: InquiryPageShellProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col pb-6 animate-in fade-in duration-300">
      <div className="pt-4">
        <InquiryStickyFormHeader
          title={title}
          icon={icon}
          onBack={() => navigate('/inquiry-dashboard')}
          onSearch={onSearch}
          onReset={onReset}
          loading={loading}
          searchLabel={searchLabel}
          extraActions={extraActions}
        />
      </div>

      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-0 py-5 space-y-5">
        {children}
      </div>
    </div>
  );
};

export default InquiryPageShell;
