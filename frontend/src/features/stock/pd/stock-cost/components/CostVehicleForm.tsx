import { TbFileDescription, TbInfoCircle } from 'react-icons/tb';
import { FormTable } from '@/components';
import type { ColumnDefinition  } from '@/components';
import type { CostVehicleItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface CostVehicleFormProps {
  vehicleList: CostVehicleItem[];
  vatRate: number;
  handleVehicleCostChange: (id: number, costPrice: number) => void;
  amountBeforeTaxValue: number;
  vatAmountValue: number;
  totalAmountIncTaxValue: number;
  isReadOnly?: boolean;
}

const CostVehicleForm = ({
  vehicleList,
  vatRate,
  handleVehicleCostChange,
  amountBeforeTaxValue,
  vatAmountValue,
  totalAmountIncTaxValue,
  isReadOnly = false
}: CostVehicleFormProps) => {
  const columns: ColumnDefinition<CostVehicleItem>[] = [
    {
      header: 'ลำดับ',
      align: 'center',
      width: '4rem',
      headerClassName: 'px-8',
      className: 'px-8',
      render: (_, idx) => <BodyText as="span" className="font-semibold text-gray-900">{(idx + 1).toString().padStart(2, '0')}</BodyText>,
    },
    {
      header: 'ยี่ห้อ',
      key: 'brand',
      render: (item) => <BodyText as="span" className="font-semibold text-gray-900 uppercase">{item.brand}</BodyText>
    },
    {
      header: 'รุ่นสินค้า',
      key: 'model_desc',
      render: (item) => <BodyText as="span" className="font-semibold text-gray-900 uppercase">{item.model_desc}</BodyText>
    },
    {
      header: 'สีรถ',
      align: 'center',
      render: (item) => <BodyText as="span" className="text-sm font-semibold text-gray-900 bg-gray-50 px-3 py-1 rounded-lg border border-gray-100 uppercase">{item.color}</BodyText>
    },
    {
      header: 'ขนาด',
      align: 'center',
      render: (item) => <BodyText as="span" className="text-gray-900 font-semibold text-sm uppercase">{item.cc} CC</BodyText>
    },
    {
      header: 'หมายเลขตัวถัง',
      align: 'center',
      render: (item) => <BodyText as="span" className="font-semibold text-gray-900 text-sm tracking-tight uppercase">{item.chassis_no}</BodyText>
    },
    {
      header: 'ต้นทุนก่อนภาษี',
      align: 'right',
      render: (item) => (
        <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2 focus-within:ring-4 focus-within:ring-primary-500/10 focus-within:border-primary-400 transition-all shadow-sm">
          <BodyText as="span" className="text-xs font-semibold text-gray-400 uppercase leading-none">THB</BodyText>
          <input type="text" inputMode="decimal" value={item.cost_price || ''} onChange={(e) => handleVehicleCostChange(item.id, Number(e.target.value.replace(/[^0-9.]/g, '')))}
            className={`w-24 bg-transparent outline-none text-right font-semibold text-gray-900 text-sm ${isReadOnly ? 'pointer-events-none opacity-50' : ''}`} placeholder="0.00" disabled={isReadOnly} />
        </div>
      )
    },
    {
      header: 'ภาษีมูลค่าเพิ่ม',
      align: 'right',
      render: (item) => {
        const vatPerUnit = Math.round(((item.cost_price * vatRate) / 100) * 100) / 100;
        return <BodyText as="span" className="font-semibold text-gray-900 text-sm tabular-nums">{vatPerUnit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
      }
    },
    {
      header: 'ต้นทุนรวมสุทธิ',
      align: 'right',
      headerClassName: 'pr-8',
      className: 'pr-8',
      render: (item) => {
        const vatPerUnit = Math.round(((item.cost_price * vatRate) / 100) * 100) / 100;
        const costWithVat = item.cost_price + vatPerUnit;
        return <BodyText as="span" className="text-base font-bold text-gray-900 tabular-nums">{costWithVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
      }
    }
  ];

  return (
    <div className="flex flex-col gap-6 p-2">
      <FormTable
        title="รายการรถ"
        icon={TbFileDescription}
        columns={columns}
        data={vehicleList}
        headerRight={
          <>
            <div className="px-5 py-2 bg-white/10 rounded-xl border border-white/10 flex items-center gap-3">
              <BodyText as="span" className="text-sm font-semibold text-gray-400 uppercase tracking-widest leading-none">อัตราภาษี</BodyText>
              <BodyText as="span" className="text-base font-bold text-white tracking-tight">{vatRate}%</BodyText>
            </div>
            <div className="px-5 py-2 bg-white/10 rounded-xl border border-white/10 flex items-center gap-3">
              <BodyText as="span" className="text-sm font-semibold text-gray-400 uppercase tracking-widest leading-none">จำนวนรถ</BodyText>
              <BodyText as="span" className="text-base font-bold text-white tracking-tight">{vehicleList.length}</BodyText>
            </div>
          </>
        }
        emptyContent={
          <div className="text-center py-32 bg-white/40 border-2 border-dashed border-gray-200 rounded-[2.5rem] backdrop-blur-sm mx-10 mt-10 mb-10">
            <div className="p-6 bg-gray-100/50 rounded-full w-fit mx-auto mb-6 border border-gray-100">
              <TbFileDescription className="w-16 h-16 text-gray-400" />
            </div>
            <SectionTitle as="h3" className="text-xl font-semibold text-gray-800 tracking-tight">ยังไม่มีรายการรถสำหรับเอกสารนี้</SectionTitle>
            <BodyText as="p" className="text-base font-semibold text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed italic">กรุณาอ้างอิงเลขใบรับสินค้าเพื่อเริ่มรายการ...</BodyText>
          </div>
        }
        footer={
          <div className="bg-gray-50/50 px-8 py-10 flex flex-col xl:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div className="p-4 bg-white border border-gray-200 rounded-2xl text-primary-500 shadow-sm"><TbInfoCircle size={28} /></div>
              <div className="flex flex-col select-none">
                <BodyText as="span" className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-1.5">ตรวจสอบความถูกต้องทางภาษี</BodyText>
                <BodyText as="p" className="text-sm font-semibold text-gray-400 leading-relaxed max-w-xs">ยอดภาษีคำนวณตามอัตรากรมสรรพากร ({vatRate}%) เพื่อความถูกต้องของราคาทุนรายคัน</BodyText>
              </div>
            </div>

            <div className="flex flex-col">
              <div className="grid grid-cols-3 text-center mb-3">
                <BodyText as="span" className="text-xs sm:text-xs font-semibold text-gray-500 uppercase tracking-widest">รวมต้นทุนก่อนภาษี</BodyText>
                <BodyText as="span" className="text-xs sm:text-xs font-semibold text-gray-500 uppercase tracking-widest">ภาษีมูลค่าเพิ่มสะสม</BodyText>
                <BodyText as="span" className="text-xs sm:text-xs font-bold text-gray-800 uppercase tracking-widest">ยอดเงินรวมสุทธิทั้งสิ้น</BodyText>
              </div>
              <div className="flex bg-white border border-gray-200 rounded-2xl shadow-sm divide-x divide-gray-200 overflow-hidden">
                <div className="flex-1 px-6 py-4 min-w-[160px] text-center flex items-center justify-center hover:bg-gray-50 transition-colors">
                  <BodyText as="span" className="text-lg sm:text-xl font-bold text-gray-700 tabular-nums">
                    {amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </BodyText>
                </div>
                <div className="flex-1 px-6 py-4 min-w-[160px] text-center flex items-center justify-center hover:bg-gray-50 transition-colors">
                  <BodyText as="span" className="text-lg sm:text-xl font-bold text-gray-700 tabular-nums">
                    {vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </BodyText>
                </div>
                <div className="flex-1 px-6 py-4 min-w-[180px] text-center bg-gray-50/50 flex items-center justify-center">
                  <BodyText as="span" className="text-xl sm:text-2xl font-bold text-gray-900 tabular-nums">
                    {totalAmountIncTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </BodyText>
                </div>
              </div>
            </div>
          </div>
        }
      />
    </div>
  );
};

export default CostVehicleForm;
