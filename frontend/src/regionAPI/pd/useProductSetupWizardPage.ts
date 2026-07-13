import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductSubmodel } from '@/regionAPI/pd/pd_product_submodel/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import { usePdProductSize } from '@/regionAPI/pd/pd_product_size/hook';
import { usePdProductDesignStyle } from '@/regionAPI/pd/pd_product_design_style/hook';
import { usePdProductType } from '@/regionAPI/pd/pd_product_type/hook';
import { usePdProductSegment } from '@/regionAPI/pd/pd_product_setup_segment/hook';

export type ProductApprovalStatus = 'draft' | 'pending' | 'approved';

export interface ProductFormData {
  type_id: number;
  type_name: string;
  brand_id: number;
  brand_name: string;
  model_id: number;
  model_name: string;
  submodel_id: number;
  submodel_name: string;
  style_id: number;
  style_name: string;
  segment_id: number;
  segment_name: string;
  color_ids: number[];
  size_id: number;
  size_name: string;
  cost_price: string;
  selling_price: string;
  selling_price_vat: string;
  approval_status: ProductApprovalStatus;
}

export interface ProductSetupItem extends ProductFormData {
  id: number;
  color_names: string;
}

export type ProductSetupModalType =
  | 'brand'
  | 'model'
  | 'submodel'
  | 'style'
  | 'color'
  | 'size'
  | 'segment'
  | null;

export interface ProductQuickAddForm {
  name: string;
  code: string;
  remark: string;
  is_active: boolean;
  product_type_id: number | '';
}

export const PRODUCT_SETUP_INITIAL_FORM: ProductFormData = {
  type_id: 0,
  type_name: '',
  brand_id: 0,
  brand_name: '',
  model_id: 0,
  model_name: '',
  submodel_id: 0,
  submodel_name: '',
  style_id: 0,
  style_name: '',
  segment_id: 0,
  segment_name: '',
  color_ids: [],
  size_id: 0,
  size_name: '',
  cost_price: '',
  selling_price: '',
  selling_price_vat: '',
  approval_status: 'draft',
};

export const PRODUCT_SETUP_INITIAL_QUICK_ADD: ProductQuickAddForm = {
  name: '',
  code: '',
  remark: '',
  is_active: true,
  product_type_id: '',
};

export interface UseProductSetupWizardPageOptions {
  // เปิด Quick Add modal ทันทีตอน mount พร้อมค่าที่ระบุ (เช่น มาจากแถว import ที่ไม่พบยี่ห้อ/รุ่น/สี)
  initialQuickAddType?: ProductSetupModalType;
  initialQuickAddName?: string;
  // ใช้ตอน initialQuickAddType เป็น 'model'/'color' — ต้องมี brand_id ก่อนถึงจะ quick add ได้
  // จึง auto-select แบรนด์ให้ถ้าชื่อตรงกับที่มีอยู่แล้ว
  initialBrandName?: string;
  // เรียกหลังสร้าง quick add สำเร็จ (ไว้ให้ผู้เรียก เช่น popup ปิดตัวเอง หรือ revalidate ต่อ)
  onQuickAddSuccess?: (type: ProductSetupModalType, name: string) => void;
}

export function useProductSetupWizardPage(options: UseProductSetupWizardPageOptions = {}) {
  const { initialQuickAddType, initialQuickAddName, initialBrandName, onQuickAddSuccess } = options;
  const [activeModal, setActiveModal] = useState<ProductSetupModalType>(initialQuickAddType ?? null);
  const [quickAddForm, setQuickAddForm] = useState<ProductQuickAddForm>(
    initialQuickAddType ? { ...PRODUCT_SETUP_INITIAL_QUICK_ADD, name: initialQuickAddName || '' } : PRODUCT_SETUP_INITIAL_QUICK_ADD,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpenColorDropdown, setIsOpenColorDropdown] = useState(false);
  const [colorSearchTerm, setColorSearchTerm] = useState('');
  const [listFilterType, setListFilterType] = useState<number>(0);
  const colorDropdownRef = useRef<HTMLDivElement>(null);

  const { data: brands, createBrand } = usePdProductBrand();
  const { data: colors, createColor } = usePdProductColor();
  const { data: sizes, createSize } = usePdProductSize();
  const { data: styles, createDesignStyle } = usePdProductDesignStyle();
  const { data: productTypes } = usePdProductType();
  const { data: segments, createSegment } = usePdProductSegment();

  const filteredColors = useMemo(() => colors.filter((c) => c.is_active !== false), [colors]);

  const searchedColorOptions = useMemo(() => {
    const term = colorSearchTerm.trim().toLowerCase();
    if (!term) return filteredColors;
    return filteredColors.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        (c.remark?.toLowerCase().includes(term) ?? false),
    );
  }, [filteredColors, colorSearchTerm]);

  const activeProductTypes = useMemo(
    () => productTypes.filter((t) => t.is_active !== false),
    [productTypes],
  );

  const productTypeOptions = useMemo(
    () =>
      activeProductTypes.map((t) => ({
        label: t.category_name,
        value: t.category_id,
      })),
    [activeProductTypes],
  );

  const getTypeNameById = (typeId: number) =>
    productTypes.find((t) => t.category_id === typeId)?.category_name ?? '';

  const crud = useSetupCrud<ProductSetupItem, ProductFormData>({
    initialData: [],
    initialForm: PRODUCT_SETUP_INITIAL_FORM,
    searchFields: [
      'type_name',
      'brand_name',
      'model_name',
      'submodel_name',
      'color_names',
      'cost_price',
      'selling_price',
      'selling_price_vat',
    ],
    toFormData: (item) => {
      const { id: _id, color_names: _colorNames, ...form } = item;
      return form;
    },
    toItem: (form, id) => ({
      id,
      ...form,
      color_names: form.color_ids
        .map((colorId) => colors.find((c) => c.id === colorId)?.name || '')
        .filter(Boolean)
        .join(', '),
    }),
    validate: (form) => {
      if (!form.brand_id) return 'กรุณาเลือกแบรนด์';
      if (!form.model_id) return 'กรุณาเลือกรุ่นหลัก';
      return null;
    },
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบรายการสินค้านี้?',
    entityLabel: 'สินค้า',
    extraFilter: (items) => items.filter((item) => item.type_id === listFilterType),
  });

  const { data: models, createModel } = usePdProductModel(crud.formData.brand_id || undefined);
  const { data: submodels, createSubmodel } = usePdProductSubmodel(crud.formData.model_id || undefined);

  const buildItem = (form: ProductFormData, id: number, status: ProductApprovalStatus): ProductSetupItem => ({
    id,
    ...form,
    approval_status: status,
    color_names: form.color_ids
      .map((colorId) => colors.find((c) => c.id === colorId)?.name || '')
      .filter(Boolean)
      .join(', '),
  });

  const validateForApproval = (form: ProductFormData) => {
    if (!form.brand_id) return 'กรุณาเลือกแบรนด์';
    if (!form.model_id) return 'กรุณาเลือกรุ่นหลัก';
    return null;
  };

  const handleSave = async (mode: 'draft' | 'pending') => {
    const isDraft = mode === 'draft';

    if (!isDraft) {
      const error = validateForApproval(crud.formData);
      if (error) {
        Alert.warning('ข้อมูลไม่ครบถ้วน', error);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (crud.editingId !== null) {
        crud.setItems((prev) =>
          prev.map((item) =>
            item.id === crud.editingId ? buildItem(crud.formData, crud.editingId, mode) : item,
          ),
        );
      } else {
        const newId = crud.items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
        crud.setItems((prev) => [...prev, buildItem(crud.formData, newId, mode)]);
      }

      if (isDraft) {
        await Alert.success(
          'บันทึกฉบับร่างสำเร็จ',
          'ข้อมูลถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้',
        );
      } else {
        await Alert.success(
          crud.editingId !== null ? 'ส่งขออนุมัติสำเร็จ' : 'บันทึกและส่งขออนุมัติสำเร็จ',
          'ข้อมูลถูกส่งไปรออนุมัติจาก CEO แล้ว',
        );
      }

      crud.resetForm();
      crud.setFormData({
        ...PRODUCT_SETUP_INITIAL_FORM,
        type_id: listFilterType,
        type_name: getTypeNameById(listFilterType),
      });
    } catch (err) {
      console.error(err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const firstType = activeProductTypes[0];
    if (!firstType) return;
    setListFilterType((prev) => (prev !== 0 ? prev : firstType.category_id));
    if (crud.editingId === null) {
      crud.setFormData((prev) =>
        prev.type_id !== 0
          ? prev
          : {
              ...prev,
              type_id: firstType.category_id,
              type_name: firstType.category_name,
            },
      );
    }
  }, [activeProductTypes, crud.editingId, crud.setFormData]);

  // Quick add 'model'/'color' ต้องมี brand_id ก่อน — auto-select แบรนด์ให้ถ้าชื่อตรงกับที่มีอยู่แล้ว
  useEffect(() => {
    if (initialQuickAddType !== 'model' && initialQuickAddType !== 'color') return;
    if (!initialBrandName) return;
    const match = brands.find((b) => b.name.trim().toLowerCase() === initialBrandName.trim().toLowerCase());
    if (match) {
      crud.setFormData((prev) => (prev.brand_id ? prev : { ...prev, brand_id: match.id, brand_name: match.name }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brands, initialQuickAddType, initialBrandName]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (colorDropdownRef.current && !colorDropdownRef.current.contains(event.target as Node)) {
        setIsOpenColorDropdown(false);
        setColorSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const updateQuickAdd = (key: keyof ProductQuickAddForm, value: ProductQuickAddForm[keyof ProductQuickAddForm]) => {
    setQuickAddForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleTypeSelect = (typeId: number) => {
    const typeName = getTypeNameById(typeId);
    setListFilterType(typeId);
    if (crud.editingId !== null) {
      crud.updateField('type_id', typeId);
      crud.updateField('type_name', typeName);
      return;
    }
    crud.setFormData({ ...PRODUCT_SETUP_INITIAL_FORM, type_id: typeId, type_name: typeName });
  };

  const openQuickAdd = (type: ProductSetupModalType) => {
    setQuickAddForm(PRODUCT_SETUP_INITIAL_QUICK_ADD);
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
            product_type_id: quickAddForm.product_type_id ? Number(quickAddForm.product_type_id) : undefined,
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
        case 'submodel':
          if (!crud.formData.model_id) throw new Error('Please select model first');
          await createSubmodel({
            model_id: crud.formData.model_id,
            submodel_name: quickAddForm.name,
            submodel_code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case 'color':
          if (!crud.formData.brand_id) throw new Error('Please select brand first');
          await createColor({
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            brand_id: crud.formData.brand_id,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case 'size':
          await createSize({
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case 'style':
          await createDesignStyle({
            name: quickAddForm.name,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case 'segment':
          await createSegment({
            name: quickAddForm.name,
            code: quickAddForm.code || '',
            is_active: quickAddForm.is_active,
          });
          break;
      }

      Alert.success('เพิ่มข้อมูลสำเร็จ', `เพิ่มข้อมูล "${quickAddForm.name}" เรียบร้อยแล้ว`);
      onQuickAddSuccess?.(activeModal, quickAddForm.name);
      setActiveModal(null);
    } catch (err) {
      console.error(err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถเพิ่มข้อมูลได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredBrands = brands.filter((b) => b.is_active !== false);
  const filteredModels = models.filter((m) => m.is_active !== false);
  const filteredSubmodels = submodels.filter((s) => s.is_active !== false);

  const toggleColorDropdown = () => {
    setIsOpenColorDropdown((prev) => {
      if (prev) setColorSearchTerm('');
      return !prev;
    });
  };

  const toggleColorSelection = (colorId: number) => {
    const isSelected = crud.formData.color_ids.includes(colorId);
    const newIds = isSelected
      ? crud.formData.color_ids.filter((id) => id !== colorId)
      : [...crud.formData.color_ids, colorId];
    crud.updateField('color_ids', newIds);
  };

  const getSelectedColorsLabel = () => {
    if (crud.formData.color_ids.length === 0) return '-- เลือกสี (ติ้กได้หลายสี) --';
    if (crud.formData.color_ids.length === 1) {
      return filteredColors.find((c) => c.id === crud.formData.color_ids[0])?.name || 'เลือกแล้ว 1 สี';
    }
    return `เลือกแล้ว ${crud.formData.color_ids.length} สี`;
  };

  const getModalTitle = () => {
    switch (activeModal) {
      case 'brand':
        return 'เพิ่มแบรนด์ใหม่ (Brand)';
      case 'model':
        return 'เพิ่มรุ่นหลักใหม่ (Model)';
      case 'submodel':
        return 'เพิ่มรุ่นย่อยใหม่ (Submodel)';
      case 'color':
        return 'เพิ่มสีใหม่ (Color)';
      case 'size':
        return 'เพิ่มขนาดซีซีใหม่ (Size CC)';
      case 'style':
        return 'เพิ่มดีไซน์ใหม่ (Style)';
      case 'segment':
        return 'เพิ่มผลิตภัณฑ์โครงสร้างใหม่';
      default:
        return '';
    }
  };

  const handleClearForm = () => {
    crud.resetForm();
    crud.setFormData({
      ...PRODUCT_SETUP_INITIAL_FORM,
      type_id: listFilterType,
      type_name: getTypeNameById(listFilterType),
    });
  };

  const handleEditItem = (item: ProductSetupItem) => {
    if (item.approval_status === 'pending') {
      Alert.info('ไม่สามารถแก้ไขได้', 'รายการนี้อยู่ระหว่างรออนุมัติจาก CEO กรุณารอผลอนุมัติก่อน');
      return;
    }
    if (item.approval_status === 'approved') {
      Alert.info('ไม่สามารถแก้ไขได้', 'รายการนี้ได้รับการอนุมัติแล้ว');
      return;
    }
    setListFilterType(item.type_id);
    crud.handleEdit(item);
  };

  const getApprovalStatusLabel = (status: ProductApprovalStatus) => {
    switch (status) {
      case 'draft':
        return 'ฉบับร่าง';
      case 'pending':
        return 'รออนุมัติ';
      case 'approved':
        return 'อนุมัติแล้ว';
      default:
        return status;
    }
  };

  return {
    ...crud,
    activeModal,
    setActiveModal,
    quickAddForm,
    isSubmitting,
    isOpenColorDropdown,
    colorSearchTerm,
    setColorSearchTerm,
    listFilterType,
    colorDropdownRef,
    brands,
    productTypes,
    colors,
    sizes,
    styles,
    segments,
    models,
    submodels,
    filteredColors,
    searchedColorOptions,
    activeProductTypes,
    productTypeOptions,
    filteredBrands,
    filteredModels,
    filteredSubmodels,
    getTypeNameById,
    handleSaveDraft: () => handleSave('draft'),
    handleSubmitForApproval: () => handleSave('pending'),
    updateQuickAdd,
    handleTypeSelect,
    openQuickAdd,
    handleQuickAddSubmit,
    toggleColorDropdown,
    toggleColorSelection,
    getSelectedColorsLabel,
    getModalTitle,
    handleClearForm,
    handleEditItem,
    getApprovalStatusLabel,
  };
}
