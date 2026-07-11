import { EmailStatusDashboard } from '../components/EmailStatusDashboard';
import { EmailStatusInquiryView } from '../components/EmailStatusInquiryView';
import { useEmailStatus } from '../view/useEmailStatus';

const EmailStatusPage = () => {
  const state = useEmailStatus();
  const { viewMode, handleNewInquiry, handleViewInquiry } = state;

  if (viewMode === 'dashboard') {
    return (
      <EmailStatusDashboard
        onNewInquiry={handleNewInquiry}
        onViewInquiry={handleViewInquiry}
      />
    );
  }

  return <EmailStatusInquiryView state={state} />;
};

export default EmailStatusPage;
