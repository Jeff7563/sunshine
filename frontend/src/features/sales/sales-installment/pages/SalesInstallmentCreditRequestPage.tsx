import { useEffect, useMemo } from 'react';
import { useCreditRequestForm } from '@/regionAPI/sl/sl_sales_installment/hooks/useCreditRequestForm';
import { CreditRequestForm } from '../components/CreditRequest/CreditRequestForm';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/queries';
import { usePdProductDesignStyle } from '@/regionAPI/pd/pd_product_design_style/queries';
import { usePdProductSize } from '@/regionAPI/pd/pd_product_size/queries';
import { usePdProductType } from '@/regionAPI/pd/pd_product_type/queries';
import { usePrPromotion } from '@/regionAPI/pr/pr_promotion/queries';

// ไม่มี master table สำหรับ "ผู้ใช้รถ" ฝั่ง backend ใช้ enum ความสัมพันธ์คงที่ไปก่อน
const CUSTOMER_CAR_USAGE = [
  { code: 'owner', name: 'เจ้าของรถ' },
  { code: 'spouse', name: 'คู่สมรส' },
  { code: 'child', name: 'บุตร' },
  { code: 'parent', name: 'บิดา/มารดา' },
  { code: 'relative', name: 'ญาติ' },
  { code: 'other', name: 'อื่นๆ' },
];

export default function SalesInstallmentCreditRequestPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formState = useCreditRequestForm();

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      formState.loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { data: brands = [] } = usePdProductBrand();
  const { data: models = [] } = usePdProductModel();
  const { data: colors = [] } = usePdProductColor();
  const { data: styles = [] } = usePdProductDesignStyle();
  const { data: sizes = [] } = usePdProductSize();
  const { data: productTypes = [] } = usePdProductType();
  const { data: promotions = [] } = usePrPromotion();

  const BRAND_OPTIONS = useMemo(
    () => brands.filter((b) => b.is_active).map((b) => ({ id: b.id, code: b.name, name: b.name })),
    [brands],
  );

  const MODEL_OPTIONS = useMemo(
    () => models.filter((m) => m.is_active !== false).map((m) => ({ id: m.id, code: m.name, name: m.name })),
    [models],
  );

  const COLOR_OPTIONS = useMemo(
    () => colors.filter((c) => c.is_active).map((c) => ({ code: c.name, name: c.name })),
    [colors],
  );

  const VARIANT_OPTIONS = useMemo(
    () => styles.filter((s) => s.is_active !== false).map((s) => ({ code: s.name, name: s.name })),
    [styles],
  );

  const SIZE_OPTIONS = useMemo(
    () => sizes.filter((s) => s.is_active !== false).map((s) => ({ code: s.name, name: s.name })),
    [sizes],
  );

  const PRODUCT_TYPE_OPTIONS = useMemo(
    () => productTypes.filter((p) => p.is_active !== false).map((p) => ({ code: p.pd_product_type_code, name: p.pd_product_type_name })),
    [productTypes],
  );

  const PROMOTION_OPTIONS = useMemo(
    () =>
      promotions
        .filter((p) => p.is_active)
        .map((p) => ({ code: `PR-${p.id}`, name: p.name })),
    [promotions],
  );

  const roundOptions = [
    { value: 'none', label: 'ไม่ปัด' },
    { value: '1', label: 'ปัด 1 บาท' },
    { value: '5', label: 'ปัด 5 บาท' },
    { value: '10', label: 'ปัด 10 บาท' },
  ];

  const options = {
    PRODUCT_TYPE_OPTIONS,
    BRAND_OPTIONS,
    MODEL_OPTIONS,
    VARIANT_OPTIONS,
    COLOR_OPTIONS,
    SIZE_OPTIONS,
    CUSTOMER_CAR_USAGE,
    PROMOTION_OPTIONS,
    roundOptions,
  };

  return (
    <CreditRequestForm
      formState={formState}
      options={options}
      setViewMode={() => navigate('/sales/installment/dashboard')}
    />
  );
}
