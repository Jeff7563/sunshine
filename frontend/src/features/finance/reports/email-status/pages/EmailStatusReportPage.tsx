import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmailStatusInquiryView } from '@/features/finance/inquiry/email-status/components/EmailStatusInquiryView';
import { useEmailStatus } from '@/features/finance/inquiry/email-status/view/useEmailStatus';

const EmailStatusReportPage = () => {
  const navigate = useNavigate();
  const today = useMemo(() => new Date().toISOString().split('T')[0] ?? '', []);
  const state = useEmailStatus({
    initialViewMode: 'inquiry',
    initialFilters: {
      dateFrom: today,
      dateTo: today,
    },
  });

  return (
    <EmailStatusInquiryView
      state={state}
      title="รายงาน Status การส่ง Email"
      onClose={() => navigate('/finance')}
    />
  );
};

export default EmailStatusReportPage;
