import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductType } from '@/regionAPI/pd/pd_product_type/queries';
import { useDocStatusDoc } from './queries';
import type {
  DocumentStatusItem,
  DocumentStatusFormData,
  DocStatusDocRecord,
} from './types';

const documentStatusFormSchema = z.object({
  pd_product_type_id: z
    .number()
    .nullable()
    .refine((v) => v != null && v !== 0, 'กรุณาเลือกประเภทสินค้า'),
  document_status_code: requiredText('กรุณาระบุรหัสสถานะเอกสาร'),
  document_status_name: requiredText('กรุณาระบุชื่อสถานะเอกสาร'),
});

const INITIAL_FORM: DocumentStatusFormData = {
  document_status_code: '',
  document_status_name: '',
  document_status_remarks: '',
  pd_product_type_id: null,
  is_active: true,
};

export function useDocumentStatusPage() {
  const { data, loading, error, createData, updateData, deleteData } = useDocStatusDoc();
  const { data: productTypes } = usePdProductType();

  const productTypeOptions = useMemo(
    () =>
      productTypes
        .filter((t) => t.is_active !== false)
        .map((t) => ({ label: t.pd_product_type_name, value: t.pd_product_type_id })),
    [productTypes],
  );

  const getProductTypeName = (typeId?: number | null) =>
    productTypes.find((t) => t.pd_product_type_id === typeId)?.pd_product_type_name ?? '';

  // แถวจาก /api/doc-status-docs (ตาราง doc_status_docs) → item ของหน้า setup
  const recordToItem = (r: DocStatusDocRecord): DocumentStatusItem => ({
    id: r.id,
    document_status_id: r.id,
    document_status_code: r.code ?? '',
    document_status_name: r.name,
    document_status_remarks: r.remark ?? '',
    pd_product_type_id: r.pd_product_type_id ?? null,
    product_type_name: getProductTypeName(r.pd_product_type_id),
    is_active: r.is_active,
    isActive: r.is_active,
  });

  const crud = useSetupCrud<DocumentStatusItem, DocumentStatusFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: ['document_status_code', 'document_status_name', 'document_status_remarks', 'product_type_name'],
    idField: 'document_status_id',
    toFormData: (item) => ({
      document_status_code: item.document_status_code,
      document_status_name: item.document_status_name,
      document_status_remarks: item.document_status_remarks ?? '',
      pd_product_type_id: item.pd_product_type_id,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      document_status_id: id,
      document_status_code: form.document_status_code,
      document_status_name: form.document_status_name,
      document_status_remarks: form.document_status_remarks,
      pd_product_type_id: form.pd_product_type_id,
      product_type_name: getProductTypeName(form.pd_product_type_id),
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(documentStatusFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบข้อมูลสถานะเอกสารนี้หรือไม่?',
    entityLabel: 'สถานะเอกสาร',
    onSave: async (form, id) => {
      const payload = {
        name: form.document_status_name,
        code: form.document_status_code,
        remark: form.document_status_remarks,
        pd_product_type_id: form.pd_product_type_id,
        is_active: form.is_active,
      };
      if (id !== null) {
        await updateData(id, payload);
      } else {
        await createData(payload);
      }
    },
    onDelete: async (id) => {
      await deleteData(id);
    },
  });

  const apiItems = useMemo(
    () => data.map(recordToItem),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, productTypes],
  );
  const { setItems } = crud;
  useEffect(() => {
    setItems(apiItems);
  }, [apiItems, setItems]);

  return { ...crud, loading, error, productTypeOptions };
}
