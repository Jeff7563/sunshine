// RegionAPI: Page controller
// File: pd\controller.ts
// Purpose: Page hook ของหน้า "ประกอบสินค้า" (ProductSetupWizard)
//   - โหลด master (ประเภท/แบรนด์/รุ่น/สี/ฯลฯ) และรายการ pd_master_vehicles
//   - จัดการฟอร์ม: กรอก, แก้ไข, บันทึกฉบับร่าง / ส่งอนุมัติ, quick-add
//   - จัดการตารางรายการ: ค้นหา, pagination, ตัวกรอง (ผ่าน productListFilters)
// UI เรียก useProductSetupWizardPage() แล้ว render — ไม่ยิง fetch ตรงจาก features

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductSubmodel } from '@/regionAPI/pd/pd_product_submodel/queries';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/queries';
import { usePdProductSize } from '@/regionAPI/pd/pd_product_size/queries';
import { usePdProductDesignStyle } from '@/regionAPI/pd/pd_product_design_style/queries';
import { usePdProductType } from '@/regionAPI/pd/pd_product_type/queries';
import { usePdProductSegment } from '@/regionAPI/pd/pd_product_setup_segment/queries';
import { usePdMasterVehicle } from '@/regionAPI/pd/pd_master_vehicle/queries';
import type { CreateVehicleRequest, PdMasterVehicle } from '@/regionAPI/pd/pd_master_vehicle/types';
import {
  applyProductListFilters,
  buildListFilterOptions,
  countActiveListFilters,
  LIST_FILTER_STATUS_OPTIONS,
  PRODUCT_LIST_FILTERS_INITIAL,
  pruneListFilters,
  type ProductListFilters,
} from '@/regionAPI/pd/productListFilters';
import {
  getApprovalStatusLabel,
  PRODUCT_SETUP_INITIAL_FORM,
  PRODUCT_SETUP_INITIAL_QUICK_ADD,
  PRODUCT_SETUP_MODAL_TITLES,
  type ProductApprovalStatus,
  type ProductFormData,
  type ProductQuickAddForm,
  type ProductSetupItem,
  type ProductSetupModalType,
} from '@/regionAPI/pd/productSetupWizardTypes';

// Re-export สำหรับ callers ที่ import จาก controller เดิม
export type {
  ProductApprovalStatus,
  ProductFormData,
  ProductQuickAddForm,
  ProductSetupItem,
  ProductSetupModalType,
} from '@/regionAPI/pd/productSetupWizardTypes';
export {
  getApprovalStatusLabel,
  PRODUCT_SETUP_INITIAL_FORM,
  PRODUCT_SETUP_INITIAL_QUICK_ADD,
} from '@/regionAPI/pd/productSetupWizardTypes';
export type { ProductListFilterOption, ProductListFilters } from '@/regionAPI/pd/productListFilters';
export {
  countActiveListFilters,
  PRODUCT_LIST_FILTERS_INITIAL,
} from '@/regionAPI/pd/productListFilters';

export interface UseProductSetupWizardPageOptions {
  // ใช้ตอนฝังเป็น popup จากหน้าอื่นที่รู้ชื่อแบรนด์อยู่แล้ว (เช่น /stock/receive)
  initialBrandName?: string;
}

const SEARCH_FIELDS: (keyof ProductSetupItem)[] = [
  'type_name',
  'brand_name',
  'model_name',
  'submodel_name',
  'color_names',
  'cost_price',
  'selling_price',
  'selling_price_vat',
];

const buildProductCode = (form: ProductFormData, colorId: number) =>
  `V${form.brand_id}-M${form.model_id}-S${form.submodel_id || 0}-C${colorId}`;

const buildVehiclePayload = (
  form: ProductFormData,
  colorId: number,
  status: ProductApprovalStatus,
): CreateVehicleRequest => ({
  product_code: buildProductCode(form, colorId),
  pd_product_brand_id: form.brand_id,
  pd_product_model_id: form.model_id,
  pd_product_submodel_id: form.submodel_id || undefined,
  pd_product_color_id: colorId,
  pd_product_type_id: form.type_id || undefined,
  pd_product_design_style_id: form.style_id || undefined,
  pd_product_segment_id: form.segment_id || undefined,
  pd_product_size_id: form.size_id || undefined,
  cost_price: form.cost_price !== '' ? Number(form.cost_price) : undefined,
  selling_price: form.selling_price !== '' ? Number(form.selling_price) : undefined,
  selling_price_vat: form.selling_price_vat !== '' ? Number(form.selling_price_vat) : undefined,
  approval_status: status,
});

const validateForSave = (form: ProductFormData) => {
  if (!form.brand_id) return 'กรุณาเลือกแบรนด์';
  if (!form.model_id) return 'กรุณาเลือกรุ่นหลัก';
  if (form.color_ids.length === 0) return 'กรุณาเลือกสีอย่างน้อย 1 สี';
  return null;
};

export function useProductSetupWizardPage(options: UseProductSetupWizardPageOptions = {}) {
  const { initialBrandName } = options;

  const [activeModal, setActiveModal] = useState<ProductSetupModalType>(null);
  const [quickAddForm, setQuickAddForm] = useState<ProductQuickAddForm>(PRODUCT_SETUP_INITIAL_QUICK_ADD);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpenColorDropdown, setIsOpenColorDropdown] = useState(false);
  const [colorSearchTerm, setColorSearchTerm] = useState('');
  const [formTypeId, setFormTypeId] = useState(0);
  const [listFilters, setListFiltersState] = useState<ProductListFilters>(PRODUCT_LIST_FILTERS_INITIAL);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const colorDropdownRef = useRef<HTMLDivElement>(null);

  const { data: brands, createBrand } = usePdProductBrand();
  const { data: colors, createColor } = usePdProductColor();
  const { data: sizes, createSize } = usePdProductSize();
  const { data: styles, createDesignStyle } = usePdProductDesignStyle();
  const { data: productTypes } = usePdProductType();
  const { data: segments, createSegment } = usePdProductSegment();
  const {
    data: vehicles,
    loading: vehiclesLoading,
    createItem: createVehicle,
    updateItem: updateVehicle,
    deleteItem: deleteVehicle,
  } = usePdMasterVehicle();
  const { data: allModels } = usePdProductModel();
  const { data: allSubmodels } = usePdProductSubmodel();

  const filterMasters = useMemo(
    () => ({
      productTypes,
      brands,
      models: allModels,
      submodels: allSubmodels,
      colors,
    }),
    [productTypes, brands, allModels, allSubmodels, colors],
  );

  const activeProductTypes = useMemo(
    () => productTypes.filter((t) => t.is_active !== false),
    [productTypes],
  );

  const productTypeOptions = useMemo(
    () =>
      activeProductTypes.map((t) => ({
        label: t.pd_product_type_name,
        value: t.pd_product_type_id,
      })),
    [activeProductTypes],
  );

  const getTypeNameById = useCallback(
    (typeId: number) =>
      productTypes.find((t) => t.pd_product_type_id === typeId)?.pd_product_type_name ?? '',
    [productTypes],
  );

  const formWithType = useCallback(
    (typeId: number): ProductFormData => ({
      ...PRODUCT_SETUP_INITIAL_FORM,
      type_id: typeId,
      type_name: getTypeNameById(typeId),
    }),
    [getTypeNameById],
  );

  const applyListFilters = useCallback(
    (items: ProductSetupItem[]) => applyProductListFilters(items, listFilters),
    [listFilters],
  );

  const crud = useSetupCrud<ProductSetupItem, ProductFormData>({
    initialData: [],
    initialForm: PRODUCT_SETUP_INITIAL_FORM,
    searchFields: SEARCH_FIELDS,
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
    extraFilter: applyListFilters,
    onDelete: async (id) => {
      const ok = await deleteVehicle(id);
      if (!ok) throw new Error('delete vehicle failed');
    },
  });

  const { data: models, createModel } = usePdProductModel(crud.formData.brand_id || undefined);
  const { data: submodels, createSubmodel } = usePdProductSubmodel(crud.formData.model_id || undefined);

  const selectedBrandId = crud.formData.brand_id;
  const filteredColors = useMemo(
    () =>
      colors.filter(
        (c) =>
          c.is_active !== false &&
          (!selectedBrandId || !c.brand_id || c.brand_id === selectedBrandId),
      ),
    [colors, selectedBrandId],
  );

  const searchedColorOptions = useMemo(() => {
    const term = colorSearchTerm.trim().toLowerCase();
    if (!term) return filteredColors;
    return filteredColors.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        (c.remark?.toLowerCase().includes(term) ?? false),
    );
  }, [filteredColors, colorSearchTerm]);

  const vehicleToItem = useCallback(
    (v: PdMasterVehicle): ProductSetupItem => {
      const colorName = colors.find((c) => c.id === v.pd_product_color_id)?.name ?? '';
      return {
        id: v.vehicle_id,
        type_id: v.pd_product_type_id ?? 0,
        type_name: getTypeNameById(v.pd_product_type_id ?? 0),
        brand_id: v.pd_product_brand_id,
        brand_name: brands.find((b) => b.id === v.pd_product_brand_id)?.name ?? '',
        model_id: v.pd_product_model_id,
        model_name: allModels.find((m) => m.id === v.pd_product_model_id)?.name ?? '',
        submodel_id: v.pd_product_submodel_id ?? 0,
        submodel_name: allSubmodels.find((s) => s.id === v.pd_product_submodel_id)?.name ?? '',
        style_id: v.pd_product_design_style_id ?? 0,
        style_name: styles.find((s) => s.id === v.pd_product_design_style_id)?.name ?? '',
        segment_id: v.pd_product_segment_id ?? 0,
        segment_name: segments.find((s) => s.id === v.pd_product_segment_id)?.name ?? '',
        color_ids: [v.pd_product_color_id],
        color_names: colorName,
        size_id: v.pd_product_size_id ?? 0,
        size_name: sizes.find((s) => s.id === v.pd_product_size_id)?.name ?? '',
        cost_price: v.cost_price != null ? String(v.cost_price) : '',
        selling_price: v.selling_price != null ? String(v.selling_price) : '',
        selling_price_vat: v.selling_price_vat != null ? String(v.selling_price_vat) : '',
        approval_status: v.approval_status,
      };
    },
    [colors, brands, allModels, allSubmodels, styles, segments, sizes, getTypeNameById],
  );

  const apiItems = useMemo(() => vehicles.map(vehicleToItem), [vehicles, vehicleToItem]);
  const { setItems: setCrudItems, pagination } = crud;

  useEffect(() => {
    setCrudItems(apiItems);
  }, [apiItems, setCrudItems]);

  const handleSave = async (mode: 'draft' | 'pending') => {
    const isDraft = mode === 'draft';
    const error = validateForSave(crud.formData);
    if (error) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', error);
      return;
    }

    setIsSubmitting(true);
    try {
      if (crud.editingId !== null) {
        const colorId = crud.formData.color_ids[0];
        if (colorId === undefined) throw new Error('missing color');
        const ok = await updateVehicle(crud.editingId, buildVehiclePayload(crud.formData, colorId, mode));
        if (!ok) throw new Error('update vehicle failed');
      } else {
        const results = await Promise.all(
          crud.formData.color_ids.map((colorId) =>
            createVehicle(buildVehiclePayload(crud.formData, colorId, mode)),
          ),
        );
        if (results.some((ok) => !ok)) {
          throw new Error('create vehicle failed (บางสีอาจมีรหัสสินค้าซ้ำกับที่บันทึกไว้แล้ว)');
        }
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
      crud.setFormData(formWithType(formTypeId));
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
    setFormTypeId((prev) => (prev !== 0 ? prev : firstType.pd_product_type_id));
    if (crud.editingId === null) {
      crud.setFormData((prev) =>
        prev.type_id !== 0
          ? prev
          : {
              ...prev,
              type_id: firstType.pd_product_type_id,
              type_name: firstType.pd_product_type_name,
            },
      );
    }
  }, [activeProductTypes, crud.editingId, crud.setFormData]);

  useEffect(() => {
    if (!initialBrandName) return;
    const match = brands.find(
      (b) => b.name.trim().toLowerCase() === initialBrandName.trim().toLowerCase(),
    );
    if (match) {
      crud.setFormData((prev) =>
        prev.brand_id ? prev : { ...prev, brand_id: match.id, brand_name: match.name },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brands, initialBrandName]);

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

  const updateQuickAdd = (
    key: keyof ProductQuickAddForm,
    value: ProductQuickAddForm[keyof ProductQuickAddForm],
  ) => {
    setQuickAddForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleTypeSelect = (typeId: number) => {
    const typeName = getTypeNameById(typeId);
    setFormTypeId(typeId);
    if (crud.editingId !== null) {
      crud.updateField('type_id', typeId);
      crud.updateField('type_name', typeName);
      return;
    }
    crud.setFormData(formWithType(typeId));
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
            product_type_id: quickAddForm.product_type_id
              ? Number(quickAddForm.product_type_id)
              : undefined,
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
      setActiveModal(null);
    } catch (err) {
      console.error(err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถเพิ่มข้อมูลได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredBrands = useMemo(() => brands.filter((b) => b.is_active !== false), [brands]);
  const filteredModels = useMemo(() => models.filter((m) => m.is_active !== false), [models]);
  const filteredSubmodels = useMemo(
    () => submodels.filter((s) => s.is_active !== false),
    [submodels],
  );

  const toggleColorDropdown = () => {
    setIsOpenColorDropdown((prev) => {
      if (prev) setColorSearchTerm('');
      return !prev;
    });
  };

  const toggleColorSelection = (colorId: number) => {
    const isSelected = crud.formData.color_ids.includes(colorId);
    crud.updateField(
      'color_ids',
      isSelected
        ? crud.formData.color_ids.filter((id) => id !== colorId)
        : [...crud.formData.color_ids, colorId],
    );
  };

  const getSelectedColorsLabel = () => {
    const { color_ids } = crud.formData;
    if (color_ids.length === 0) return '-- เลือกสี (ติ้กได้หลายสี) --';
    if (color_ids.length === 1) {
      return filteredColors.find((c) => c.id === color_ids[0])?.name || 'เลือกแล้ว 1 สี';
    }
    return `เลือกแล้ว ${color_ids.length} สี`;
  };

  const getModalTitle = () => (activeModal ? PRODUCT_SETUP_MODAL_TITLES[activeModal] : '');

  const handleClearForm = () => {
    crud.resetForm();
    crud.setFormData(formWithType(formTypeId));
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
    setFormTypeId(item.type_id);
    crud.handleEdit(item);
  };

  const listFilterOptions = useMemo(
    () => buildListFilterOptions(listFilters, filterMasters),
    [listFilters, filterMasters],
  );

  const setListFilters = useCallback(
    (next: ProductListFilters) => {
      setListFiltersState(pruneListFilters(next, filterMasters));
    },
    [filterMasters],
  );

  const resetListFilters = useCallback(() => {
    setListFiltersState(PRODUCT_LIST_FILTERS_INITIAL);
  }, []);

  const listFilterActiveCount = useMemo(() => countActiveListFilters(listFilters), [listFilters]);

  useEffect(() => {
    pagination.setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listFilters]);

  return {
    ...crud,
    vehiclesLoading,
    activeModal,
    setActiveModal,
    quickAddForm,
    isSubmitting,
    isOpenColorDropdown,
    colorSearchTerm,
    setColorSearchTerm,
    listFilterType: formTypeId,
    listFilters,
    setListFilters,
    resetListFilters,
    listFilterActiveCount,
    isFilterDrawerOpen,
    setIsFilterDrawerOpen,
    listFilterTypeOptions: listFilterOptions.typeOptions,
    listFilterBrandOptions: listFilterOptions.brandOptions,
    listFilterModelOptions: listFilterOptions.modelOptions,
    listFilterSubmodelOptions: listFilterOptions.submodelOptions,
    listFilterColorOptions: listFilterOptions.colorOptions,
    listFilterStatusOptions: LIST_FILTER_STATUS_OPTIONS,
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
