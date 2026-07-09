import { useCallback, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { z } from 'zod';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useDocSetDocumentPrefixes } from '@/regionAPI/doc/doc_set_document_prefixes';
import { useDocPurposes } from '@/regionAPI/doc/doc_purposes';
import { FALLBACK_BRANCH_CODE, initialFormatConfig } from '@/regionAPI/doc/doc_number_setup/constants';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { DocSetDocumentPrefixRecord, DocSetDocumentPrefixUpsertPayload } from '@/regionAPI/doc/doc_set_document_prefixes';
import type { DocPurposeRecord, DocPurposePayload } from '@/regionAPI/doc/doc_purposes';

const documentPrefixFormSchema = z.object({
  group_name: requiredText('กรุณาระบุกลุ่มเอกสาร'),
  doc_name: requiredText('กรุณากรอกชื่อเอกสาร'),
  doc_code: requiredText('กรุณากรอกรหัสเอกสาร'),
});

const purposeFormSchema = z.object({
  purpose_key: requiredText('กรุณากรอก Purpose Key'),
  label: requiredText('กรุณากรอกชื่อ'),
});

export function usePrefixDocOsPage() {
  const { data, loading, createItem, updateItem, deleteItem } = useDocSetDocumentPrefixes();
  const {
    data: purposes,
    createItem: createPurpose,
    updateItem: updatePurpose,
    deleteItem: deletePurpose,
  } = useDocPurposes();
  const { account } = useAuth();

  const branchCode = account?.branch_code || FALLBACK_BRANCH_CODE;
  const formatConfig = initialFormatConfig;

  const groups = useMemo(
    () => Array.from(new Set(data.map((d) => d.group_name))).filter(Boolean),
    [data],
  );

  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [modal, setModal] = useState<{ open: boolean; item?: DocSetDocumentPrefixRecord | null }>({
    open: false,
  });
  const [purposeModal, setPurposeModal] = useState<{
    open: boolean;
    item?: DocPurposeRecord | null;
  }>({ open: false });

  const currentGroup = activeGroup ?? groups[0] ?? null;
  const displayItems = currentGroup ? data.filter((d) => d.group_name === currentGroup) : [];

  const openAdd = useCallback(() => setModal({ open: true, item: null }), []);
  const openEdit = useCallback(
    (item: DocSetDocumentPrefixRecord) => setModal({ open: true, item }),
    [],
  );
  const closeModal = useCallback(() => setModal({ open: false }), []);
  const closePurposeModal = useCallback(() => setPurposeModal({ open: false }), []);

  const handleToggle = useCallback(
    async (item: DocSetDocumentPrefixRecord) => {
      try {
        await updateItem(item.prefix_id, {
          group_name: item.group_name,
          doc_name: item.doc_name,
          doc_code: item.doc_code,
          description: item.description,
          is_active: !item.is_active,
        });
      } catch {
        Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', confirmButtonText: 'ตกลง' });
      }
    },
    [updateItem],
  );

  const handleDelete = useCallback(
    async (item: DocSetDocumentPrefixRecord) => {
      const r = await Swal.fire({
        icon: 'warning',
        title: `ลบ "${item.doc_name}"?`,
        text: 'ไม่สามารถกู้คืนได้',
        showCancelButton: true,
        confirmButtonText: 'ลบ',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: '#ef4444',
      });
      if (r.isConfirmed) {
        try {
          await deleteItem(item.prefix_id);
        } catch {
          Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', confirmButtonText: 'ตกลง' });
        }
      }
    },
    [deleteItem],
  );

  const handleDeletePurpose = useCallback(
    async (item: DocPurposeRecord) => {
      const r = await Swal.fire({
        icon: 'warning',
        title: `ลบ "${item.label}"?`,
        text: 'prefix ที่ใช้ purpose นี้จะถูกเคลียร์ค่า "ใช้กับ" ออก',
        showCancelButton: true,
        confirmButtonText: 'ลบ',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: '#ef4444',
      });
      if (r.isConfirmed) {
        try {
          await deletePurpose(item.purpose_id);
        } catch {
          Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', confirmButtonText: 'ตกลง' });
        }
      }
    },
    [deletePurpose],
  );

  const saveDocument = useCallback(
    async (payload: DocSetDocumentPrefixUpsertPayload) => {
      const validationError = getFirstValidationError(documentPrefixFormSchema, payload);
      if (validationError) {
        Swal.fire({ icon: 'warning', title: validationError, confirmButtonText: 'ตกลง' });
        throw new Error(validationError);
      }

      if (modal.item) {
        await updateItem(modal.item.prefix_id, payload);
      } else {
        await createItem(payload);
        setActiveGroup(payload.group_name);
      }
    },
    [createItem, modal.item, updateItem],
  );

  const savePurpose = useCallback(
    async (payload: DocPurposePayload) => {
      const validationError = getFirstValidationError(purposeFormSchema, payload);
      if (validationError) {
        Swal.fire({ icon: 'warning', title: validationError, confirmButtonText: 'ตกลง' });
        throw new Error(validationError);
      }

      if (purposeModal.item) {
        await updatePurpose(purposeModal.item.purpose_id, payload);
      } else {
        await createPurpose(payload);
      }
    },
    [createPurpose, purposeModal.item, updatePurpose],
  );

  return {
    data,
    purposes,
    loading,
    groups,
    activeGroup,
    setActiveGroup,
    currentGroup,
    displayItems,
    modal,
    purposeModal,
    branchCode,
    formatConfig,
    openAdd,
    openEdit,
    closeModal,
    closePurposeModal,
    setPurposeModal,
    handleToggle,
    handleDelete,
    handleDeletePurpose,
    saveDocument,
    savePurpose,
  };
}
