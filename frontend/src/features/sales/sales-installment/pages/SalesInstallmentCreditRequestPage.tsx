import { useMemo } from 'react';
import { useCreditRequestForm } from '@/regionAPI/sl/pageHooks/sales-installment/hooks/useCreditRequestForm';
import { CreditRequestForm } from '../components/CreditRequest/CreditRequestForm';
import { useNavigate } from 'react-router-dom';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import { usePrPromotion } from '@/regionAPI/pr/pr_promotion/hook';

const PRODUCT_TYPE_OPTIONS = [
  { code: 'รถจักรยานยนต์', name: 'รถจักรยานยนต์' },
  { code: 'รถยนต์', name: 'รถยนต์' },
  { code: 'รถไฟฟ้า', name: 'รถไฟฟ้า' },
  { code: 'สกูตเตอร์', name: 'สกูตเตอร์' },
];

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

const thCls = 'bg-gray-100/80 px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-b border-gray-200';

const TableRow = ({ row, idx, selected, onSelect, columns, onChange }: any) => (
  <tr
    onClick={onSelect}
    className={`group cursor-pointer transition-colors border-b border-gray-50 last:border-0 ${selected ? 'bg-primary-50/50' : 'hover:bg-gray-50/50'}`}
  >
    <td className="px-4 py-3 text-center text-sm font-medium text-gray-500">{idx + 1}</td>
    {columns.map((col: any) => (
      <td key={col.key} className="px-4 py-2">
        <input
          type="text"
          value={row[col.key]}
          onChange={(e) => onChange(row.id, col.key, e.target.value)}
          placeholder={col.placeholder}
          className={`w-full bg-transparent px-3 py-2 text-[15px] font-normal outline-none transition-all rounded-lg border border-transparent ${selected ? 'focus:bg-white focus:border-primary-200 focus:ring-4 focus:ring-primary-500/10' : 'group-hover:bg-white group-hover:border-gray-200 focus:bg-white focus:border-gray-200'}`}
        />
      </td>
    ))}
  </tr>
);

export default function SalesInstallmentCreditRequestPage() {
  const navigate = useNavigate();
  const formState = useCreditRequestForm();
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
    thCls,
    TableRow,
  };

  return (
    <CreditRequestForm
      formState={formState}
      options={options}
      setViewMode={() => navigate('/sales/installment/dashboard')}
    />
  );
}
