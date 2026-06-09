import { useState } from 'react';
import { useCreditRequestForm } from '../hooks/useCreditRequestForm';
import { CreditRequestForm } from '../components/CreditRequest/CreditRequestForm';
import { CreditRequestDashboard } from '../components/CreditRequest/CreditRequestDashboard';

const PRODUCT_TYPE_OPTIONS = [
  { code: 'รถจักรยานยนต์', name: 'รถจักรยานยนต์' },
  { code: 'รถยนต์', name: 'รถยนต์' },
  { code: 'รถไฟฟ้า', name: 'รถไฟฟ้า' },
  { code: 'สกูตเตอร์', name: 'สกูตเตอร์' },
];
const BRAND_OPTIONS = [
  { code: 'Honda', name: 'Honda' },
  { code: 'Yamaha', name: 'Yamaha' },
  { code: 'Suzuki', name: 'Suzuki' },
  { code: 'Kawasaki', name: 'Kawasaki' },
];
const MODEL_OPTIONS = [
  { code: 'Wave 125', name: 'Wave 125' },
  { code: 'NMAX', name: 'NMAX' },
  { code: 'Ninja 300', name: 'Ninja 300' },
];
const VARIANT_OPTIONS = [
  { code: 'Standard', name: 'Standard' },
  { code: 'Sport', name: 'Sport' },
];
const COLOR_OPTIONS = [
  { code: 'แดง', name: 'แดง' },
  { code: 'น้ำเงิน', name: 'น้ำเงิน' },
  { code: 'ขาว', name: 'ขาว' },
  { code: 'ดำ', name: 'ดำ' },
];
const SIZE_OPTIONS = [
  { code: '125cc', name: '125 cc' },
  { code: '150cc', name: '150 cc' },
  { code: '300cc', name: '300 cc' },
];
const CUSTOMER_CAR_USAGE = [
  { code: 'CX-01', name: 'กสิกร จงพรรคดี'},
  { code: 'CX-02', name: 'กรุงไทย จงทำดี'},
];

const thCls = "bg-gray-100/80 px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-b border-gray-200";

const TableRow = ({ row, idx, selected, onSelect, columns, onChange }: any) => {
  return (
    <tr 
      onClick={onSelect}
      className={`
        group cursor-pointer transition-colors border-b border-gray-50 last:border-0
        ${selected ? 'bg-orange-50/50' : 'hover:bg-gray-50/50'}
      `}
    >
      <td className="px-4 py-3 text-center text-sm font-medium text-gray-500">
        {idx + 1}
      </td>
      {columns.map((col: any) => (
        <td key={col.key} className="px-4 py-2">
          <input 
            type="text" 
            value={row[col.key]}
            onChange={(e) => onChange(row.id, col.key, e.target.value)}
            placeholder={col.placeholder}
            className={`
              w-full bg-transparent px-3 py-2 text-[15px] font-medium outline-none transition-all rounded-lg border border-transparent
              ${selected 
                ? 'focus:bg-white focus:border-orange-200 focus:ring-4 focus:ring-orange-500/10' 
                : 'group-hover:bg-white group-hover:border-gray-200 focus:bg-white focus:border-gray-200'}
            `}
          />
        </td>
      ))}
    </tr>
  );
};

export default function SalesHirePurchaseRequestPage() {
  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('form');
  const formState = useCreditRequestForm();

  const roundOptions = [
    { value: 'none', label: 'ไม่ปัด' },
    { value: '1', label: 'ปัด 1 บาท' },
    { value: '5', label: 'ปัด 5 บาท' },
    { value: '10', label: 'ปัด 10 บาท' },
  ];

  const mocks = {
    PRODUCT_TYPE_OPTIONS, BRAND_OPTIONS, MODEL_OPTIONS,
    VARIANT_OPTIONS, COLOR_OPTIONS, SIZE_OPTIONS, CUSTOMER_CAR_USAGE,
    roundOptions, thCls, TableRow
  };

  return viewMode === 'dashboard' ? (
    <CreditRequestDashboard 
      setViewMode={setViewMode} 
      title="บันทึกใบคำขอเช่าซื้อ" 
      isHirePurchase={true} 
    />
  ) : (
    <CreditRequestForm 
      formState={formState} 
      mocks={mocks} 
      setViewMode={setViewMode} 
      title="บันทึกใบคำขอเช่าซื้อ" 
      isHirePurchase={true} 
    />
  );
}
