import { useEffect, useState } from 'react';
import { TbClipboardCheck } from 'react-icons/tb';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import {
  createEmptySalesInstallmentCreditRequestForm,
  type SalesInstallmentCreditRequestFormData,
} from '../type';

import { Card, StatusBadge } from '../../components/SalesUI';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';

import type { CreditStatus, CreditRequestRow, TabKey } from '../components/CreditApprovalTabs/types';
import { STATUS_CONFIG, STATUS_OPTIONS, CREDIT_APPROVAL_TABS } from '../components/CreditApprovalTabs/constants';
import { CreditApprovalFilter } from '../components/CreditApprovalTabs/CreditApprovalFilter';
import { ListTab } from '../components/CreditApprovalTabs/ListTab';
import { FinanceTab } from '../components/CreditApprovalTabs/FinanceTab';
import { GuarantorTab } from '../components/CreditApprovalTabs/GuarantorTab';
import { HistoryTab } from '../components/CreditApprovalTabs/HistoryTab';
import { ResultTab } from '../components/CreditApprovalTabs/ResultTab';
import { CreditApprovalDashboard } from '../components/CreditApprovalTabs/CreditApprovalDashboard';

export default function SalesInstallmentCreditApprovalPage() {
  const [viewMode, setViewMode]         = useState<'dashboard' | 'form'>('dashboard');
  const [activeTab, setActiveTab]       = useState<TabKey>('list');
  const [selectedId, setSelectedId]     = useState<number | null>(null);
  
  // MOCK ROWS for demo
  const [rows, setRows]                 = useState<CreditRequestRow[]>([
    { id: 1, creditRequestNo: 'CR6705-0001', branchCode: 'B001', customerName: 'สมชาย ใจดี', salespersonId: 'SP01', status: 'WLP' },
    { id: 2, creditRequestNo: 'CR6705-0002', branchCode: 'B001', customerName: 'สมหญิง รักดี', salespersonId: 'SP02', status: 'C' },
  ]);
  const [searched, setSearched]         = useState(false);

  // Filter state
  const [filterCreditNo, setFilterCreditNo]         = useState('');
  const [filterCustomerCode, setFilterCustomerCode] = useState('');
  const [filterCustomerName, setFilterCustomerName] = useState('');
  const [filterDateFrom, setFilterDateFrom]         = useState('');
  const [filterStatus, setFilterStatus]             = useState<CreditStatus>('WLP');

  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm()
  );

  const setField = <K extends keyof SalesInstallmentCreditRequestFormData>(
    key: K, value: SalesInstallmentCreditRequestFormData[K]
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

  const selectedRow = rows.find((r: any) => r.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedRow) return;
    const [firstName = '', ...rest] = selectedRow.customerName.split(' ');
    const mappedStatus = selectedRow.status === 'WLP' ? 'W' : selectedRow.status;
    setFormData((prev) => ({
      ...prev,
      branchCode: selectedRow.branchCode,
      creditRequestNo: selectedRow.creditRequestNo,
      customerName: selectedRow.customerName,
      firstName,
      lastName: rest.join(' '),
      salespersonId: selectedRow.salespersonId,
      approvalStatus: mappedStatus,
    }));
  }, [selectedRow]);

  const handleSearch = () => {
    let filtered = rows;

    if (filterCreditNo) {
      filtered = filtered.filter((r: any) =>
        r.creditRequestNo.toLowerCase().includes(filterCreditNo.toLowerCase())
      );
    }
    if (filterCustomerName) {
      filtered = filtered.filter((r: any) =>
        r.customerName.toLowerCase().includes(filterCustomerName.toLowerCase())
      );
    }
    if (filterStatus === 'WLP') {
      filtered = filtered.filter((r: any) => ['W', 'L', 'P'].includes(r.status as string));
    } else if (filterStatus) {
      filtered = filtered.filter((r: any) => r.status === filterStatus);
    }

    setRows(filtered as any);
    setSearched(true);
    setSelectedId(null);
  };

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
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="อนุมัติใบคำขอสินเชื่อ"
          icon={TbClipboardCheck}
          onBack={() => setViewMode('dashboard')}
          topOffset="top-[97px]"
          extraActions={
            <button 
              onClick={handleSearch} 
              className="flex items-center gap-2 h-10 px-5 rounded-xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 transition-colors shadow-sm shadow-orange-500/20"
            >
              <FaMagnifyingGlass size={16} />
              ค้นหา
            </button>
          }
        />

        <div className="px-8 pt-6">
          <CreditApprovalFilter
            filterDateFrom={filterDateFrom}
            setFilterDateFrom={setFilterDateFrom}
            filterCustomerCode={filterCustomerCode}
            setFilterCustomerCode={setFilterCustomerCode}
            filterCustomerName={filterCustomerName}
            setFilterCustomerName={setFilterCustomerName}
            filterCreditNo={filterCreditNo}
            setFilterCreditNo={setFilterCreditNo}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            onSearch={handleSearch}
          />
        </div>

        <div className="mt-4">
          <LineTabs
            className="!static !top-0"
            tabs={CREDIT_APPROVAL_TABS}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as TabKey)}
          />
        </div>

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4">
          {activeTab === 'list' && (
            <ListTab
              rows={rows}
              searched={searched}
              selectedId={selectedId}
              setSelectedId={setSelectedId}
            />
          )}

          {activeTab === 'finance' && (
            <FinanceTab formData={formData} setField={setField} />
          )}

          {activeTab === 'guarantor' && <GuarantorTab />}

          {activeTab === 'history' && <HistoryTab searched={searched} />}

          {activeTab === 'result' && <ResultTab formData={formData} setField={setField} />}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 bg-gray-50/60 px-8 py-4">
          {STATUS_OPTIONS.slice(0, 6).map(({ value }) => (
            <StatusBadge 
              key={value} 
              status={value} 
              label={STATUS_CONFIG[value]?.label || value} 
              color={STATUS_CONFIG[value]?.color || ''} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}