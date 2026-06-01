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

export default function SalesInstallmentCreditApprovalPage() {
  const [activeTab, setActiveTab]       = useState<TabKey>('list');
  const [selectedId, setSelectedId]     = useState<number | null>(null);
  const [rows, setRows]                 = useState<CreditRequestRow[]>([]);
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

  return (
    <div className="space-y-6">
      <StickyFormHeader
        title="อนุมัติใบคำขอสินเชื่อ"
        icon={TbClipboardCheck}
        onBack={() => globalThis.history.back()}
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

      <Card className="overflow-hidden">
        <LineTabs
          className="!static !top-0"
          tabs={CREDIT_APPROVAL_TABS}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as TabKey)}
        />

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

        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 bg-gray-50/60 px-6 py-3">
          {STATUS_OPTIONS.slice(0, 6).map(({ value }) => (
            <StatusBadge 
              key={value} 
              status={value} 
              label={STATUS_CONFIG[value]?.label || value} 
              color={STATUS_CONFIG[value]?.color || ''} 
            />
          ))}
        </div>
      </Card>
    </div>
  );
}