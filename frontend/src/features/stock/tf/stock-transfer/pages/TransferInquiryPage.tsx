import React from 'react';
import TransferInquiryView from '../components/TransferInquiryView';

const TransferInquiryPage: React.FC = () => {
  return (
    <div className="h-full relative overflow-hidden bg-white">
      <TransferInquiryView onBack={() => {}} />
    </div>
  );
};

export default TransferInquiryPage;
