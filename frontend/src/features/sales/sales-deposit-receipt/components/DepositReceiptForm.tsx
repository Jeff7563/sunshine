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
  setField: (field: keyof DepositReceipt, value: any) => void;
  activeTab: 'reference_and_customer' | 'deposit_type' | 'tax_and_amount';
  handleTaxSystemChange: (system: 'vat' | 'no_vat') => void;
  handleAmountBeforeTaxChange: (amount: number) => void;
}

export const DepositReceiptForm: React.FC<DepositReceiptFormProps> = ({ 
  data, 
  setField: onChange, 
  activeTab,
  handleTaxSystemChange,
  handleAmountBeforeTaxChange 
}) => {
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

  return (