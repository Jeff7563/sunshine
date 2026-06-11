import { useState } from 'react';
import {
  createEmptySalesInstallmentCreditRequestForm,
  type SalesInstallmentCreditRequestFormData,
} from '../type';

import type { TabKey } from '../components/CreditApprovalTabs/types';
import { CreditApprovalDetails } from '../components/CreditApprovalTabs/CreditApprovalDetails';

export default function SalesInstallmentCreditApprovalPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('occupation');
  
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm()
  );

  return (
    <CreditApprovalDetails
      formData={formData}
      setFormData={setFormData}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onSave={() => alert('บันทึกผลการอนุมัติสำเร็จ!')}
    />
  );
}