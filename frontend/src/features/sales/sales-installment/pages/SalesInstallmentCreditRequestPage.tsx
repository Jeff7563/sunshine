import { useEffect, useMemo } from 'react';
import { useCreditRequestForm } from '@/regionAPI/sl/sl_sales_installment/hooks/useCreditRequestForm';
import { CreditRequestForm } from '../components/CreditRequest/CreditRequestForm';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/queries';
import { usePrPromotion } from '@/regionAPI/pr/pr_promotion/queries';
import { PRODUCT_TYPE_OPTIONS } from '@/regionAPI/sl/sl_sales_installment/constants/contractOptions';

const VARIANT_OPTIONS = [
  { code: 'Standard', name: 'Standard' },
  { code: 'Sport', name: 'Sport' },
];

const SIZE_OPTIONS = [
  { code: '125cc', name: '125 cc' },
  { code: '150cc', name: '150 cc' },
  { code: '300cc', name: '300 cc' },
];

const CUSTOMER_CAR_USAGE = [
  { code: 'CX-01', name: 'กสิกร จงพรรคดี' },
  { code: 'CX-02', name: 'กรุงไทย จงทำดี' },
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
