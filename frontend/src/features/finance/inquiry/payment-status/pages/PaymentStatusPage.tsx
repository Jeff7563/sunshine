import { PaymentStatusDashboard } from '../components/PaymentStatusDashboard';
import { PaymentStatusInquiryView } from '../components/PaymentStatusInquiryView';
import { usePaymentStatus } from '../view/usePaymentStatus';

const PaymentStatusPage = () => {
  const state = usePaymentStatus();
  const { viewMode, handleNewInquiry, handleViewInquiry } = state;

  if (viewMode === 'dashboard') {
    return (
      <PaymentStatusDashboard
        onNewInquiry={handleNewInquiry}
        onViewInquiry={handleViewInquiry}
      />
    );
  }

  return <PaymentStatusInquiryView state={state} />;
};

export default PaymentStatusPage;
