import { useEffect, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { financeCompanySchema, validateForm } from '@/utils/schemas';
import { useFinanceCompanySetup } from './hook';
import type {
  OgSetupFinanceCompanyRecord,
  OgSetupFinanceCompanyUpsertUpsertPayload,
} from './types';
import type { OgVendorCompanyRecord } from '@/regionAPI/og/og_vendor_company/types';

export const FINANCE_COMPANY_INITIAL_FORM: OgSetupFinanceCompanyUpsertUpsertPayload = {
  company_code: '',
  prefix_id: undefined,
  company_name: '',
  address_line1: '',
  address_line2: '',
  phone: '',
  email: '',
  commition_rate: '',
  debtor_account_code: '',
  tax_id: '',
  type_company: 'HQ',
  branch_no: '',
  fix_term_years_actual: undefined,
  fix_term_years: undefined,
};

const toFinanceValidation = (form: OgSetupFinanceCompanyUpsertUpsertPayload) => ({
  financeCode: form.company_code,
  financeName: form.company_name,
  address1: form.address_line1,
  address2: form.address_line2,
  phone: form.phone,
  email: form.email,
  financeCommission:
    form.commition_rate && !Number.isNaN(Number(form.commition_rate))
      ? Number(form.commition_rate)
      : undefined,
  compulsoryInsuranceCommission: undefined,
  salesStaffCommission: undefined,
  compulsoryInsuranceSalesStaffCommission: undefined,
  debtorAccountCode: form.debtor_account_code,
  taxId: form.tax_id,
  organizationType: form.type_company === 'BRANCH' ? 'branch' : 'head-office',
  branch: form.branch_no,
  commissionCalculationMethod:
    form.fix_term_years_actual !== undefined ? 'installment-years' : 'fix-years',
  fixYears: form.fix_term_years,
  isActive: true,
});

export function useFinanceCompanyPage() {
  const {
    data,
    loading,
    error,
    createFinanceCompanySetup,
    updateFinanceCompanySetup,
    deleteFinanceCompanySetup,
  } = useFinanceCompanySetup();

  const [debtorDisplayValue, setDebtorDisplayValue] = useState('');

  const crud = useSetupCrud<
    OgSetupFinanceCompanyRecord,
    OgSetupFinanceCompanyUpsertUpsertPayload
  >({
    initialData: data,
    initialForm: FINANCE_COMPANY_INITIAL_FORM,
    idField: 'id',
    searchFields: ['company_code', 'company_name', 'phone', 'email', 'tax_id'],
    toFormData: (item) => ({
      company_code: item.company_code,
      prefix_id: item.prefix_id,
      company_name: item.company_name ?? '',
      address_line1: item.address_line1,
      address_line2: item.address_line2,
      phone: item.phone,
      email: item.email,
      commition_rate: item.commition_rate,
      debtor_account_code: item.debtor_account_code,
      tax_id: item.tax_id,
      type_company: item.type_company,
      branch_no: item.branch_no,
      fix_term_years_actual: item.fix_term_years_actual,
      fix_term_years: item.fix_term_years,
    }),
    toItem: (form, id) => ({
      id,
      company_code: form.company_code,
      company_name: form.company_name,
      address_line1: form.address_line1,
      address_line2: form.address_line2 ?? '',
      phone: form.phone,
      email: form.email,
      commition_rate: form.commition_rate ?? '',
      debtor_account_code: form.debtor_account_code ?? '',
      tax_id: form.tax_id ?? '',
      type_company: form.type_company,
      branch_no: form.branch_no,
      fix_term_years_actual: form.fix_term_years_actual,
      fix_term_years: form.fix_term_years,
      prefix_id: form.prefix_id,
    }),
    validate: (form) => {
      const errors = validateForm(financeCompanySchema, toFinanceValidation(form));
      return Object.values(errors)[0] ?? null;
    },
    entityLabel: 'ข้อมูล',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
    onSave: async (form, id) => {
      if (id !== null) {
        await updateFinanceCompanySetup(id, form);
      } else {
        await createFinanceCompanySetup(form);
      }
    },
    onDelete: async (id) => {
      await deleteFinanceCompanySetup(id);
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  const handleEdit = (
    item: OgSetupFinanceCompanyRecord,
    vendorList: OgVendorCompanyRecord[] = [],
  ) => {
    const debtorAccount = vendorList.find(
      (v) => v.account_code === item.debtor_account_code,
    );
    setDebtorDisplayValue(
      debtorAccount
        ? `${debtorAccount.account_code} - ${debtorAccount.vendor_name}`
        : item.debtor_account_code || '',
    );
    crud.handleEdit(item);
  };

  const resetForm = () => {
    crud.resetForm();
    setDebtorDisplayValue('');
  };

  const handleDebtorAccountSelect = (
    item: OgVendorCompanyRecord,
    formData: OgSetupFinanceCompanyUpsertUpsertPayload,
  ) => {
    crud.setFormData({ ...formData, debtor_account_code: item.account_code });
    setDebtorDisplayValue(`${item.account_code} - ${item.vendor_name}`);
  };

  const applyCompanySelection = (
    licenseKey: string,
    companyName: string,
    formData: OgSetupFinanceCompanyUpsertUpsertPayload,
  ) => {
    crud.setFormData({
      ...formData,
      company_code: licenseKey,
      company_name: companyName,
    });
  };

  const applyCreatedCompany = (
    licenseKey: string,
    companyName: string,
    formData: OgSetupFinanceCompanyUpsertUpsertPayload,
  ) => {
    crud.setFormData({
      ...formData,
      company_code: licenseKey,
      company_name: companyName,
    });
    void Alert.success('สำเร็จ', `เพิ่มบริษัท "${companyName}" เรียบร้อยแล้ว`);
  };

  return {
    ...crud,
    loading,
    error,
    debtorDisplayValue,
    setDebtorDisplayValue,
    handleEdit,
    resetForm,
    handleDebtorAccountSelect,
    applyCompanySelection,
    applyCreatedCompany,
  };
}
