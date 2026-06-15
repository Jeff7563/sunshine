import React from 'react';
import { useNavigate } from 'react-router-dom';
import TransferInquiryView from '../components/TransferInquiryView';

const TransferInquiryPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <TransferInquiryView onBack={() => navigate('/stock/transfer')} />
  );
};

export default TransferInquiryPage;
