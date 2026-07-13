import { useEffect } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useOgBranch } from './queries';
import type { OgBranchRecord, CreateOgBranchRequest } from './types';

const branchFormSchema = z.object({
  og_branch_code: requiredText('กรุณากรอกรหัสและชื่อสาขา'),
  og_branch_name: requiredText('กรุณากรอกรหัสและชื่อสาขา'),
  og_branch_province_id: z.number().refine((v) => v !== 0, 'กรุณาเลือกจังหวัด'),
  og_branch_status: z.boolean(),
});

const INITIAL_FORM: CreateOgBranchRequest = {
  og_branch_code: '',
  og_branch_name: '',
  og_branch_status: true,
  og_branch_province_id: 0,
};

export function useBranchPage() {
  const { data, loading, createBranch, updateBranch, deleteBranch } = useOgBranch();

  const crud = useSetupCrud<OgBranchRecord, CreateOgBranchRequest>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'og_branch_id',
    searchFields: ['og_branch_code', 'og_branch_name'],
    toFormData: (item) => ({
      og_branch_code: item.og_branch_code ?? '',
      og_branch_name: item.og_branch_name ?? '',
      og_branch_status: item.og_branch_status ?? true,
      og_branch_province_id: item.og_branch_province_id
        ? Number(item.og_branch_province_id)
        : 0,
    }),
    toItem: (form, id) => ({
      og_branch_id: id,
      og_branch_code: form.og_branch_code,
      og_branch_name: form.og_branch_name,
      og_branch_status: form.og_branch_status,
      og_branch_province_id: form.og_branch_province_id,
    }),
    entityLabel: 'สาขา',
    onSave: async (form, id) => {
      if (id !== null) {
        await updateBranch(id, form);
      } else {
        await createBranch(form);
      }
    },
    onDelete: async (id) => {
      await deleteBranch(id);
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  const handleSubmit = async () => {
    const validationError = getFirstValidationError(branchFormSchema, crud.formData);
    if (validationError) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', validationError);
      return;
    }
    try {
      await crud.handleSubmit();
    } catch (error) {
      console.error(error);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลสาขาได้');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบสาขานี้?')) return;
    try {
      await deleteBranch(id);
      Alert.success('สำเร็จ', 'ลบข้อมูลสาขาเรียบร้อยแล้ว');
      crud.resetForm();
    } catch (error) {
      console.error(error);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลสาขาได้');
    }
  };

  return { ...crud, handleSubmit, handleDelete, loading, branches: data };
}
