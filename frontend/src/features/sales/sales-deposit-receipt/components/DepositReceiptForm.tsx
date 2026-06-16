import { SectionTitle } from '@/components';
import React, { useState } from 'react';
import { DepositReceipt } from '../mocks/deposit-receipt.mock';
import { useCtmCustomers } from '@/regionAPI/ctm';
import { useOgBranch } from '@/regionAPI/og';
import { DepositPartsTable } from './DepositPartsTable';
import { TbFileInvoice, TbUser, TbCashBanknote, TbReceiptTax, TbBuildingStore } from 'react-icons/tb';
import DatePicker from '@/components/forms/DatePicker';
import LookupField from '@/components/forms/LookupField';
import LookupModal, { LookupColumn } from '@/components/forms/LookupModal';

interface DepositReceiptFormProps {
  data: DepositReceipt;
  onChange: (field: keyof DepositReceipt, value: any) => void;
}

export const DepositReceiptForm: React.FC<DepositReceiptFormProps> = ({ data, onChange }) => {
  const [isCustomerLookupOpen, setIsCustomerLookupOpen] = useState(false);
  const [isBranchLookupOpen, setIsBranchLookupOpen] = useState(false);
  
  const { data: customers } = useCtmCustomers();
  const { data: branches } = useOgBranch();
  
  const customerColumns: LookupColumn[] = [
    { key: 'customer_code', label: 'รหัสลูกค้า', width: '30%' },
    { key: 'customer_name', label: 'ชื่อ-นามสกุล', width: '40%' },
    { key: 'phone', label: 'เบอร์โทรศัพท์', width: '30%' },
  ];

  const branchColumns: LookupColumn[] = [
    { key: 'branch_code', label: 'รหัสสาขา', width: '40%' },
    { key: 'branch_name', label: 'ชื่อสาขา', width: '60%' },
  ];
  
  const handleTaxSystemChange = (system: 'vat' | 'no_vat') => {
    onChange('tax_system', system);
    if (system === 'no_vat') {
      onChange('tax_rate', 0);
      onChange('vat_amount', 0);
      onChange('total_amount', data.amount_before_tax);
    } else {
      onChange('tax_rate', 7);
      const vat = (data.amount_before_tax * 7) / 100;
      onChange('vat_amount', vat);
      onChange('total_amount', data.amount_before_tax + vat);
    }
  };

  const handleAmountBeforeTaxChange = (amount: number) => {
    onChange('amount_before_tax', amount);
    if (data.tax_system === 'vat') {
      const vat = (amount * data.tax_rate) / 100;
      onChange('vat_amount', vat);
      onChange('total_amount', amount + vat);
    } else {
      onChange('total_amount', amount);
    }
  };

  return (