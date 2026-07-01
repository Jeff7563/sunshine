import { SectionTitle } from '@/components/data-display/Typography';
import { TbFileText, TbCalendar, TbUsers, TbCash } from 'react-icons/tb';
import { FaMotorcycle } from 'react-icons/fa6';
import type { SalesTransaction } from '@/regionAPI/sl/pageHooks/sales-transaction/types';

interface DetailSectionProps {
  title: string;
  icon: any;
  children: React.ReactNode;
}

export const DetailSection = ({ title, icon: Icon, children }: DetailSectionProps) => (
  <div className="flex flex-col gap-4 mb-2">
    <div className="flex items-center gap-2 pb-2 border-b-2 border-slate-100">
      <div className="text-primary-500">
        <Icon size={22} />
      </div>
      <SectionTitle as="h4" className="text-[15px] font-bold text-slate-800 tracking-wide">{title}</SectionTitle>
    </div>
    <div className="grid grid-cols-1 gap-2">
      {children}
    </div>
  </div>
);

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
}

export const DetailRow = ({ label, value, highlight }: DetailRowProps) => (
  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4 py-1.5 border-b border-slate-50 last:border-0">
    <span className="text-[13px] font-medium text-slate-500 shrink-0">{label}</span>
    <span
      className={`text-[14px] text-left sm:text-right break-words ${
        highlight ? 'text-primary-650 font-black' : 'text-slate-800 font-semibold'
      }`}
    >
      {value || '-'}
    </span>
  </div>
);

interface TransactionDataSectionProps {
  transaction: SalesTransaction;
}

export const TransactionDataSection = ({ transaction }: TransactionDataSectionProps) => (
  <DetailSection title="ข้อมูลธุรกรรมหลัก" icon={TbFileText}>
    <DetailRow label="เลขที่เอกสาร" value={transaction.invoice_no} highlight />
    <DetailRow label="วันที่ทำรายการ" value={transaction.display_date} />
    <DetailRow label="ประเภทการขาย" value={transaction.sales_type} />
    {transaction.finance_contract_ref && (
      <DetailRow label="รหัสอ้างอิงสัญญา" value={transaction.finance_contract_ref} />
    )}
    {transaction.finance_partner && (
      <DetailRow label="บริษัทไฟแนนซ์" value={transaction.finance_partner} />
    )}
  </DetailSection>
);

// ─── Group 2: Vehicle Data Section ─────────────────────────────────────────────────────
interface VehicleDataSectionProps {
  transaction: SalesTransaction;
}

export const VehicleDataSection = ({ transaction }: VehicleDataSectionProps) => (
  <DetailSection title="ข้อมูลตัวรถและสต็อก" icon={FaMotorcycle}>
    <DetailRow label="ยี่ห้อ/รุ่น" value={`${transaction.vehicle.brand} ${transaction.vehicle.model}`} />
    <DetailRow label="ปี/สี" value={`${transaction.vehicle.year} / ${transaction.vehicle.color}`} />
    <DetailRow label="เลขตัวถัง" value={transaction.vehicle.chassis_no} highlight />
    <DetailRow label="เลขเครื่องยนต์" value={transaction.vehicle.engine_no} />
    <DetailRow label="คลังสินค้า" value={transaction.vehicle.warehouse_name || transaction.vehicle.warehouse_id} />
  </DetailSection>
);

// ─── Group 3: Premiums Data Section ─────────────────────────────────────────────────────
interface PremiumsDataSectionProps {
  transaction: SalesTransaction;
}

export const PremiumsDataSection = ({ transaction }: PremiumsDataSectionProps) => (
  <DetailSection title="ข้อมูลของแถมและการส่งมอบ" icon={TbCalendar}>
    {transaction.premiums.compulsory_motor_insurance && (
      <DetailRow
        label="พ.ร.บ."
        value={transaction.premiums.compulsory_motor_insurance.name}
      />
    )}
    {transaction.premiums.registration && (
      <DetailRow
        label="ค่าจดทะเบียน"
        value={transaction.premiums.registration.name}
      />
    )}
    {transaction.premiums.additional_premiums.length > 0 && (
      <DetailRow
        label="ของแถมเพิ่มเติม"
        value={
          <div className="flex flex-col gap-1 items-end">
            {transaction.premiums.additional_premiums.map((p, idx) => (
              <span key={idx} className="bg-slate-100 px-2 py-0.5 rounded-md text-xs">{p.name}</span>
            ))}
          </div>
        }
      />
    )}
    <DetailRow label="เลขที่ใบเบิกสินค้า" value={transaction.premiums.picking_slip_no} />
  </DetailSection>
);

// ─── Group 4: Financial Data Section ─────────────────────────────────────────────────────
interface FinancialDataSectionProps {
  transaction: SalesTransaction;
}

export const FinancialDataSection = ({ transaction }: FinancialDataSectionProps) => (
  <DetailSection title="ข้อมูลสรุปทางการเงิน" icon={TbCash}>
    <DetailRow
      label="ราคารถหน้าร้าน"
      value={`฿${transaction.financial.msrp.toLocaleString('th-TH')}`}
    />
    <DetailRow
      label="ส่วนลด"
      value={`฿${transaction.financial.discount.toLocaleString('th-TH')}`}
    />
    <div className="my-2 border-t border-dashed border-slate-200" />
    <DetailRow
      label="ราคาขายสุทธิ"
      value={`฿${transaction.financial.net_sale_price.toLocaleString('th-TH')}`}
      highlight
    />
    {transaction.sales_type !== 'cash' && (
      <>
        <DetailRow
          label="เงินมัดจำ"
          value={`฿${transaction.financial.actual_down_payment.toLocaleString('th-TH')}`}
        />
        <DetailRow
          label="ยอดจัดไฟแนนซ์"
          value={`฿${transaction.financial.financed_amount.toLocaleString('th-TH')}`}
        />
      </>
    )}
  </DetailSection>
);

// ─── Group 5: CRM Data Section ───────────────────────────────────────────────────────────
interface CRMDataSectionProps {
  transaction: SalesTransaction;
}

export const CRMDataSection = ({ transaction }: CRMDataSectionProps) => (
  <DetailSection title="ข้อมูลบุคลากรและลูกค้า" icon={TbUsers}>
    <DetailRow label="ชื่อลูกค้า" value={transaction.crm.customer_name} highlight />
    <DetailRow label="เบอร์โทรศัพท์" value={transaction.crm.customer_phone} />
    <DetailRow label="พนักงานขาย" value={transaction.crm.salesperson_name} />
    {transaction.crm.referral_broker_id && (
      <DetailRow label="รหัสผู้แนะนำ" value={transaction.crm.referral_broker_id} />
    )}
  </DetailSection>
);
