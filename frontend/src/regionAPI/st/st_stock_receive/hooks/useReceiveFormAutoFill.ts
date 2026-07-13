import { useEffect } from 'react';
import { fetchDocNoByPurpose } from '@/regionAPI/doc/doc_set_document_prefixes/queries';
import type { Account } from '@/regionAPI/auth/types';
import type { StockReceiveFormData, StockReceiveItem, ReceiveVehicleFormData } from '../types';
import {
  VEHICLE_CONDITION,
  READY_TO_SELL,
  SYSTEM_USER,
  PLACEHOLDER_CREATORS,
  DEFAULT_BRANCH_CODE,
  RECEIVE_DOC_PURPOSE,
  RECEIVE_DOC_DATE_FORMAT,
} from '../constants';

interface BranchOption {
  og_branch_id: number;
  og_branch_code?: string;
  og_branch_name?: string;
}

interface UseReceiveFormAutoFillParams {
  isFormOpen: boolean;
  editingId: number | null;
  isTransactionActive: boolean;
  account: Account | null | undefined;
  branches: BranchOption[];
  allItems: StockReceiveItem[];
  formData: StockReceiveFormData;
  setFormData: React.Dispatch<React.SetStateAction<StockReceiveFormData>>;
  setVehicleForm: React.Dispatch<React.SetStateAction<ReceiveVehicleFormData>>;
  userName: string;
}

/** เติมค่า default ให้ formData อัตโนมัติตอนเปิดฟอร์มรับสินค้าใหม่ (สาขา, เลขที่เอกสาร, ชื่อผู้บันทึก, ผู้ออกใบกำกับ) */
export function useReceiveFormAutoFill({
  isFormOpen,
  editingId,
  isTransactionActive,
  account,
  branches,
  allItems,
  formData,
  setFormData,
  setVehicleForm,
  userName,
}: UseReceiveFormAutoFillParams): void {
  useEffect(() => {
    if (isFormOpen && !editingId && account) {
      const branchFromCode = account.branch_code ? branches.find((b) => b.og_branch_code === account.branch_code) : null;
      const correctBranchId = branchFromCode ? branchFromCode.og_branch_id : account.branch_id;

      if (correctBranchId && formData.branch_id !== correctBranchId) {
        setFormData((prev) => ({ ...prev, branch_id: correctBranchId }));
      }
    }
  }, [isFormOpen, editingId, account, branches, formData.branch_id, setFormData]);

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.receive_id && isTransactionActive) {
      const defaultBranchId = formData.branch_id || account?.branch_id || branches[0]?.og_branch_id;
      const branchInfo = branches.find((b) => b.og_branch_id === defaultBranchId);
      const branchCode = branchInfo?.og_branch_code || account?.branch_code || DEFAULT_BRANCH_CODE;

      // gen เลขที่ใบรับรถจาก prefix ที่ตั้งไว้ใน Prefix Doc OS (purpose = stock_receive)
      // running นับจากเลขบิลที่มีอยู่แล้วใน DB (allItems) ไม่พึ่ง localStorage
      let cancelled = false;
      const existingCodes = allItems.map((i) => i.receive_id).filter(Boolean);
      fetchDocNoByPurpose(RECEIVE_DOC_PURPOSE, existingCodes, branchCode, RECEIVE_DOC_DATE_FORMAT).then((docNo) => {
        if (cancelled) return;
        setFormData((prev) => ({
          ...prev,
          receive_id: docNo ?? prev.receive_id,
          branch_id: defaultBranchId || 0,
          // ไม่ auto เลือกคลังให้ — ผู้ใช้เลือกเอง
          source_from: formData.condition === VEHICLE_CONDITION.NEW ? READY_TO_SELL : prev.source_from,
        }));
      });
      return () => {
        cancelled = true;
      };
    }
  }, [
    isFormOpen,
    editingId,
    formData.receive_id,
    isTransactionActive,
    formData.branch_id,
    branches,
    formData.condition,
    account?.branch_id,
    account?.branch_code,
    allItems,
    setFormData,
  ]);

  useEffect(() => {
    if (userName !== SYSTEM_USER.UNKNOWN && !editingId) {
      setFormData((p) =>
        PLACEHOLDER_CREATORS.includes(p.created_by ?? '') ? { ...p, created_by: userName } : p,
      );
      setVehicleForm((p) =>
        PLACEHOLDER_CREATORS.includes(p.created_by ?? '') ? { ...p, created_by: userName } : p,
      );
    }
  }, [userName, editingId, setFormData, setVehicleForm]);

  useEffect(() => {
    if (formData.supplier_id && formData.creditor_name && !formData.invoice_issuer_name) {
      setFormData((prev) => ({ ...prev, invoice_issuer_name: prev.creditor_name }));
    }
  }, [formData.supplier_id, formData.creditor_name, formData.invoice_issuer_name, setFormData]);
}
