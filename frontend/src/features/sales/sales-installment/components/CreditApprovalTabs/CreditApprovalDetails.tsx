export const CreditApprovalDetails = ({ formState }: any) => {
  const { activeTab } = formState;

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'occupation':
        return <OccupationTab formState={formState} readOnly />;
      case 'address':
        return <AddressTab formState={formState} readOnly />;
      case 'productDetails':
        return <ProductDetailsTab formState={formState} readOnly />;
      case 'accessories':
        return <AccessoriesTab formState={formState} readOnly />;
      case 'guarantor':
        return <GuarantorTab formState={formState} readOnly />;
      case 'contact':
        return <ContactTab formState={formState} readOnly />;
      case 'attachments':
        return <AttachmentsTab formState={formState} readOnly />;
      case 'history':
        return <ApprovalHistoryTab />;
      case 'result':
        return <ApprovalResultTab formState={formState} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col space-y-6">
      <TopSection formState={formState} readOnly />

      <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
        {renderActiveTab()}
      </div>
    </div>
  );
};