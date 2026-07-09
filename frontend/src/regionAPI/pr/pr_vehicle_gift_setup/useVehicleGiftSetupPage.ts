import { useEffect, useMemo, useRef, useState } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError } from '@/utils/schemas';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePrFreebiePage } from '@/regionAPI/pr/pr_freebie/hooks/usePrFreebiePage';
import type { PrFreebieRecord } from '@/regionAPI/pr/pr_freebie/types';
import type { VehicleGiftFormData, VehicleGiftSetupItem } from './types';

export type VehicleGiftModalType = 'brand' | 'model' | 'gift' | null;

export interface VehicleGiftQuickAddForm {
  name: string;
  code: string;
  remark: string;
  amount: string;
  is_active: boolean;
}

export const VEHICLE_GIFT_INITIAL_FORM: VehicleGiftFormData = {
  brand_id: 0,
  brand_name: '',
  model_id: 0,
  model_name: '',
  freebie_ids: [],
};

export const VEHICLE_GIFT_INITIAL_QUICK_ADD: VehicleGiftQuickAddForm = {
  name: '',
  code: '',
  remark: '',
  amount: '',
  is_active: true,
};

const vehicleGiftFormSchema = z.object({
  brand_id: z.number().min(1, 'กรุณาเลือกแบรนด์'),
  model_id: z.number().min(1, 'กรุณาเลือกรุ่นหลัก'),
  freebie_ids: z.array(z.number()).min(1, 'กรุณาเลือกของแถมอย่างน้อย 1 รายการ'),
});

export function useVehicleGiftSetupPage() {
  const [activeModal, setActiveModal] = useState<VehicleGiftModalType>(null);
  const [quickAddForm, setQuickAddForm] = useState<VehicleGiftQuickAddForm>(VEHICLE_GIFT_INITIAL_QUICK_ADD);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpenGiftDropdown, setIsOpenGiftDropdown] = useState(false);
  const [giftSearchTerm, setGiftSearchTerm] = useState('');
  const giftDropdownRef = useRef<HTMLDivElement>(null);

  const { data: brands, createBrand } = usePdProductBrand();
  const { freebieRecords, createPrFreebie } = usePrFreebiePage();
  const freebies: PrFreebieRecord[] = freebieRecords;

  const crud = useSetupCrud<VehicleGiftSetupItem, VehicleGiftFormData>({
    initialData: [],
    initialForm: VEHICLE_GIFT_INITIAL_FORM,
    searchFields: ['brand_name', 'model_name', 'freebie_names'],
    toFormData: (item) => {
      const { id: _id, freebie_names: _names, ...form } = item;
      return form;
    },
    toItem: (form, id) => ({
      id,
      ...form,
      freebie_names: form.freebie_ids
        .map((freebieId) => freebies.find((f) => f.pr_freebie_id === freebieId)?.freebie_name || '')
        .filter(Boolean)
        .join(', '),
    }),
    validate: (form) => getFirstValidationError(vehicleGiftFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบรายการรถ+ของแถมนี้?',
    entityLabel: 'รถ+ของแถม',
  });

  const { data: models, createModel } = usePdProductModel(crud.formData.brand_id || undefined);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (giftDropdownRef.current && !giftDropdownRef.current.contains(event.target as Node)) {
        setIsOpenGiftDropdown(false);
        setGiftSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredBrands = brands.filter((b) => b.is_active !== false);
  const filteredModels = models.filter((m) => m.is_active !== false);
  const filteredFreebies = freebies.filter((f) => f.is_active !== false);

  const searchedFreebies = useMemo(() => {
    const term = giftSearchTerm.trim().toLowerCase();
    if (!term) return filteredFreebies;
    return filteredFreebies.filter(
      (f) =>
        f.freebie_name.toLowerCase().includes(term) ||
        (f.freebie_code?.toLowerCase().includes(term) ?? false),
    );
  }, [filteredFreebies, giftSearchTerm]);

  const updateQuickAdd = (key: keyof VehicleGiftQuickAddForm, value: VehicleGiftQuickAddForm[keyof VehicleGiftQuickAddForm]) => {
    setQuickAddForm((prev) => ({ ...prev, [key]: value }));
  };

  const openQuickAdd = (type: VehicleGiftModalType) => {
    setQuickAddForm(VEHICLE_GIFT_INITIAL_QUICK_ADD);
    setActiveModal(type);
  };

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddForm.name.trim()) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกชื่อที่ต้องการเพิ่ม');
      return;
    }

    setIsSubmitting(true);
    try {
      switch (activeModal) {
        case 'brand':
          await createBrand({
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case 'model':
          if (!crud.formData.brand_id) throw new Error('Please select brand first');
          await createModel({
            brand_id: crud.formData.brand_id,
            model_name: quickAddForm.name,
            model_code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case 'gift':
          await createPrFreebie({
            freebie_code: quickAddForm.code || quickAddForm.name.slice(0, 20),
            freebie_name: quickAddForm.name,
            description: quickAddForm.remark || undefined,
            amount: quickAddForm.amount ? Number(quickAddForm.amount) : undefined,
            is_active: quickAddForm.is_active,
          });
          break;
      }

      Alert.success('เพิ่มข้อมูลสำเร็จ', `เพิ่มข้อมูล "${quickAddForm.name}" เรียบร้อยแล้ว`);
      setActiveModal(null);
    } catch (err) {
      console.error(err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถเพิ่มข้อมูลได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleGiftDropdown = () => {
    setIsOpenGiftDropdown((prev) => {
      if (prev) setGiftSearchTerm('');
      return !prev;
    });
  };

  const toggleGiftSelection = (freebieId: number) => {
    const isSelected = crud.formData.freebie_ids.includes(freebieId);
    const newIds = isSelected
      ? crud.formData.freebie_ids.filter((id) => id !== freebieId)
      : [...crud.formData.freebie_ids, freebieId];
    crud.updateField('freebie_ids', newIds);
  };

  const getSelectedGiftsLabel = () => {
    if (crud.formData.freebie_ids.length === 0) return '-- เลือกของแถม (ติ้กได้หลายชิ้น) --';
    if (crud.formData.freebie_ids.length === 1) {
      return freebies.find((f) => f.pr_freebie_id === crud.formData.freebie_ids[0])?.freebie_name || 'เลือกแล้ว 1 ชิ้น';
    }
    return `เลือกแล้ว ${crud.formData.freebie_ids.length} ชิ้น`;
  };

  const getModalTitle = () => {
    switch (activeModal) {
      case 'brand':
        return 'เพิ่มแบรนด์ใหม่ (Brand)';
      case 'model':
        return 'เพิ่มรุ่นหลักใหม่ (Model)';
      case 'gift':
        return 'เพิ่มของแถมใหม่ (Freebie)';
      default:
        return '';
    }
  };

  return {
    ...crud,
    activeModal,
    setActiveModal,
    quickAddForm,
    isSubmitting,
    isOpenGiftDropdown,
    giftSearchTerm,
    setGiftSearchTerm,
    giftDropdownRef,
    brands,
    freebies,
    models,
    filteredBrands,
    filteredModels,
    searchedFreebies,
    updateQuickAdd,
    openQuickAdd,
    handleQuickAddSubmit,
    toggleGiftDropdown,
    toggleGiftSelection,
    getSelectedGiftsLabel,
    getModalTitle,
  };
}
