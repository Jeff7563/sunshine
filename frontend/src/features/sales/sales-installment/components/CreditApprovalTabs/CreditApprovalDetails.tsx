

// Request tabs (read-only)
import { TopSection } from '../CreditRequest/TopSection';
import { OccupationTab } from '../CreditRequest/tabs/OccupationTab';
import { AddressTab } from '../CreditRequest/tabs/AddressTab';
import { ProductDetailsTab } from '../CreditRequest/tabs/ProductDetailsTab';
import { AccessoriesTab } from '../CreditRequest/tabs/AccessoriesTab';
import { GuarantorTab } from '../CreditRequest/tabs/GuarantorTab';
import { ContactTab } from '../CreditRequest/tabs/ContactTab';
import { AttachmentsTab } from '../CreditRequest/tabs/AttachmentsTab';

// Approval tabs
import { ApprovalHistoryTab } from './ApprovalHistoryTab';
import { ApprovalResultTab } from './ApprovalResultTab';

export const CreditApprovalDetails = ({
  formData,
  setFormData,
  activeTab,
  resultPanelProps,
}: any) => {

  const formState = {
    formData,
    setField: (key: string, value: any) => setFormData((prev: any) => ({ ...prev, [key]: value }))
  };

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
        return <ApprovalResultTab formState={formState} {...(resultPanelProps || {})} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <TopSection formState={formState} readOnly />

      <div className="space-y-4">
        {renderActiveTab()}
      </div>
    </div>
  );
};
