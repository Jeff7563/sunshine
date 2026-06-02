import { useEffect, useState } from 'react';
import {
  createEmptySalesInstallmentCreditRequestForm,
  type SalesInstallmentCreditRequestFormData,
} from '../type';

import type { CreditStatus, CreditRequestRow, TabKey } from '../components/CreditApprovalTabs/types';
import { CreditApprovalDashboard } from '../components/CreditApprovalTabs/CreditApprovalDashboard';
import { CreditApprovalDetails } from '../components/CreditApprovalTabs/CreditApprovalDetails';

export default function SalesInstallmentCreditApprovalPage() {
  const [viewMode, setViewMode]         = useState<'dashboard' | 'form'>('dashboard');
  const [activeTab, setActiveTab]       = useState<TabKey>('occupation');
  const [selectedId, setSelectedId]     = useState<number | null>(null);
  
  // MOCK ROWS for demo
  const [rows, setRows]                 = useState<CreditRequestRow[]>([
    { id: 1, creditRequestNo: 'CR6705-0001', branchCode: 'B001', customerName: 'สมชาย ใจดี', salespersonId: 'SP01', status: 'WLP', requestDate: '2023-01-10', amount: 50000, lockBy: '', lock: false },
    { id: 2, creditRequestNo: 'CR6705-0002', branchCode: 'B001', customerName: 'สมหญิง รักดี', salespersonId: 'SP02', status: 'C', requestDate: '2023-01-12', amount: 45000, lockBy: '', lock: false },
  ]);

  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm()
  );

  const selectedRow = rows.find((r: any) => r.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedRow) return;
    const [firstName = '', ...rest] = selectedRow.customerName.split(' ');
    const mappedStatus = selectedRow.status === 'WLP' ? 'W' : selectedRow.status;
    setFormData((prev) => ({
      ...prev,
      branch: selectedRow.branchCode, // mapped to branch
      creditRequestNo: selectedRow.creditRequestNo,
      firstName,
      lastName: rest.join(' '),
      salesperson: selectedRow.salespersonId, // mapped to salesperson
      approvalStatus: mappedStatus,
    }));
    setActiveTab('occupation'); // Reset tab on row change
  }, [selectedRow]);

  if (viewMode === 'dashboard') {
    return (
      <CreditApprovalDashboard 
        setViewMode={setViewMode} 
        rows={rows} 
        setSelectedId={setSelectedId} 
      />
    );
  }

  return (
    <CreditApprovalDetails
      formData={formData}
      setFormData={setFormData}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onBack={() => setViewMode('dashboard')}
      onSave={() => alert('บันทึกผลการอนุมัติสำเร็จ!')}
    />
  );
}