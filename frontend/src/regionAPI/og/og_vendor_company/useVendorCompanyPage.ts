import { useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { filterItems } from '@/utils/core/filterUtils';
import { useVendorCompany } from './hook';
import type { OgVendorCompanyRecord, OgVendorCompanyUpsertUpsertPayload } from './types';

export const VENDOR_COMPANY_INITIAL_FORM: OgVendorCompanyUpsertUpsertPayload = {
  prefix_id: undefined,
  vendor_name: '',
  address: '',
  phone_no: '',
  email: '',
  credit_term_days: undefined,
  vendor_type: 'company',
  account_code: '',
  customer_ref_id: undefined,
  tax_id: '',
  org_type: 'head-office',
  branch_no: '',
  default_payment_method: 'CASH',
  remark: '',
  is_active: true,
  bank_id: undefined,
  bank_account_no: '',
  bank_account_name: '',
  bank_branch: '',
  vendor_company_types_id: null,
  typesell: [],
};

export function useVendorCompanyPage() {
  const {
    data: items,
    loading,
    error,
    createVendorCompany,
    updateVendorCompany,
    deleteVendorCompany,
  } = useVendorCompany();

  const [editingId, setEditingId] = useState<number | null>(null);

  const saveVendor = async (
    formData: OgVendorCompanyUpsertUpsertPayload,
    id: number | null = editingId,
  ) => {
    if (id !== null) {
      await updateVendorCompany(id, formData);
    } else {
      await createVendorCompany(formData);
    }
    await Alert.success(
      id ? 'แก้ไขข้อมูลสำเร็จ' : 'บันทึกข้อมูลสำเร็จ',
      id
        ? 'ข้อมูลผู้ขายได้รับการอัปเดตเรียบร้อย'
        : 'เพิ่มข้อมูลผู้ขายใหม่เรียบร้อย',
    );
  };

  const handleDeleteVendor = async (id: number) => {
    const result = await Alert.confirmDelete(
      'คุณแน่ใจว่าต้องการลบข้อมูลผู้ขายรายนี้?',
      'ยืนยันการลบ',
    );
    if (!result.isConfirmed) return false;
    try {
      await deleteVendorCompany(id);
      if (editingId === id) {
        setEditingId(null);
      }
      await Alert.success('ลบสำเร็จ', 'ข้อมูลผู้ขายถูกลบเรียบร้อย');
      return true;
    } catch (err) {
      console.error('Delete error:', err);
      await Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลผู้ขายได้');
      return false;
    }
  };

  const filterVendors = (searchTerm: string) =>
    filterItems({
      items,
      searchTerm,
      searchFields: ['vendor_name', 'phone_no', 'tax_id'] as (keyof OgVendorCompanyRecord)[],
    });

  const startEdit = (item: OgVendorCompanyRecord) => {
    setEditingId(item.vendor_id);
    return {
      prefix_id: item.prefix_id,
      vendor_name: item.vendor_name || '',
      address: item.address || '',
      phone_no: item.phone_no || '',
      email: item.email || '',
      credit_term_days: item.credit_term_days || 0,
      vendor_type: item.vendor_type || 'company',
      account_code: item.account_code || '',
      customer_ref_id: item.customer_ref_id ?? undefined,
      tax_id: item.tax_id || '',
      org_type: item.org_type || 'head-office',
      branch_no: item.branch_no || '',
      default_payment_method: item.default_payment_method || 'CASH',
      remark: item.remark || '',
      is_active: item.is_active !== undefined ? item.is_active : true,
      bank_id: item.bank_id ?? undefined,
      bank_account_no: item.bank_account_no || '',
      bank_account_name: item.bank_account_name || '',
      bank_branch: item.bank_branch || '',
      og_vendor_company_types_id: item.og_vendor_company_types_id ?? undefined,
      typesell: item.typesell || [],
    } satisfies OgVendorCompanyUpsertUpsertPayload;
  };

  const resetEditing = () => {
    setEditingId(null);
  };

  return {
    items,
    loading,
    error,
    editingId,
    saveVendor,
    handleDeleteVendor,
    filterVendors,
    startEdit,
    resetEditing,
  };
}

export type {
  OgVendorCompanyRecord as VendorCompany,
  OgVendorCompanyUpsertUpsertPayload as VendorCompanyFormData,
};
