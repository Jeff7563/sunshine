import { insuranceCompanySchema } from './schemas';
import { OgSetInsurverseCompanyUpsertPayload } from '@/regionAPI/og/og_set_insurverse_company/types';
import { useEffect, useMemo, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import {  validateForm } from '@/utils/schemas';
import { useInsurverseCompany } from './queries';
import { INITIAL_FORM, SEARCH_FIELDS } from './constants';
import type {
  OgSetInsurverseCompanyRecord,
} from './types';
import { useInsInsuranceTypes } from '@/regionAPI/ins/ins_insurance_types/queries';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductSubmodel } from '@/regionAPI/pd/pd_product_submodel/queries';
import {
  checkDuplicateCompanyCode,
  enrichCompanyRows,
  prepareCompanyPayload,
  recordToFormData,
  toCompanyValidation,
} from '@/regionAPI/ins/ins_insurance_types/utils/insuranceFormUtils';

export function useInsurverseCompanyPage() {
  const { data: insuranceTypeList = [] } = useInsInsuranceTypes();
  const { data: brandData = [] } = usePdProductBrand();
  const { data: allSubmodels = [] } = usePdProductSubmodel();
  const {
    data,
    loading,
    createInsurverseCompany,
    updateInsurverseCompany,
  } = useInsurverseCompany();

  const [isSaving, setIsSaving] = useState(false);

  const enrichedItems = useMemo(
    () => enrichCompanyRows(data, insuranceTypeList, brandData, allSubmodels),
    [data, insuranceTypeList, brandData, allSubmodels],
  );

  const crud = useSetupCrud<
    OgSetInsurverseCompanyRecord,
    OgSetInsurverseCompanyUpsertPayload
  >({
    initialData: enrichedItems,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: SEARCH_FIELDS,
    toFormData: (item) => recordToFormData(item, insuranceTypeList),
    toItem: (form, id) => {
      const payload = prepareCompanyPayload(form);
      return { id, ...payload } as OgSetInsurverseCompanyRecord;
    },
    entityLabel: 'ข้อมูลประกันภัย',
  });

  useEffect(() => {
    crud.setItems(enrichedItems);
  }, [enrichedItems, crud.setItems]);

  const handleSubmit = async () => {
    if (!crud.formData.insurance_type_id) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกประเภทประกัน');
      return;
    }

    const payload = prepareCompanyPayload(crud.formData);
    const errors = validateForm(
      insuranceCompanySchema,
      toCompanyValidation(payload),
    );
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find(
        (err) => typeof err === 'string',
      );
      await Alert.warning(
        'ข้อมูลไม่ครบถ้วน',
        (firstError as string) || 'กรุณาตรวจสอบข้อมูลบริษัทประกัน',
      );
      return;
    }

    if (
      payload.insurance_activation_date &&
      payload.insurance_expiry_date &&
      payload.insurance_activation_date > payload.insurance_expiry_date
    ) {
      await Alert.warning('ข้อมูลไม่ถูกต้อง', 'วันเปิดใช้ต้องไม่เกินวันหมดอายุ');
      return;
    }

    if (
      checkDuplicateCompanyCode(
        data,
        payload.insurverse_company_code,
        crud.editingId,
      )
    ) {
      await Alert.warning(
        'ข้อมูลซ้ำ',
        `รหัสบริษัท "${payload.insurverse_company_code}" มีอยู่ในระบบแล้ว`,
      );
      return;
    }

    setIsSaving(true);
    try {
      if (crud.editingId !== null) {
        await updateInsurverseCompany(crud.editingId, payload);
        await Alert.success('อัพเดตสำเร็จ', 'ข้อมูลประกันภัยถูกอัพเดตเรียบร้อยแล้ว');
      } else {
        await createInsurverseCompany(payload);
        await Alert.success('บันทึกสำเร็จ', 'ข้อมูลประกันภัยถูกบันทึกเรียบร้อยแล้ว');
      }
      crud.resetForm();
    } catch {
      await Alert.error(
        'เกิดข้อผิดพลาด',
        crud.editingId !== null
          ? 'ไม่สามารถอัพเดตข้อมูลประกันภัยได้'
          : 'ไม่สามารถบันทึกข้อมูลประกันภัยได้',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return {
    ...crud,
    items: enrichedItems,
    loading: loading || isSaving,
    isSaving,
    handleSubmit,
    insuranceTypeList,
    brandData,
    allSubmodels,
  };
}
