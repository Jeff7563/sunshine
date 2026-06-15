import { SectionTitle } from '@/components';
import { TbFileText, TbCalendar, TbUsers, TbCash } from 'react-icons/tb';
import { FaMotorcycle } from 'react-icons/fa6';
import type { SalesTransaction } from '../types';


interface DetailSectionProps {
  title: string;
  icon: any;
  children: React.ReactNode;
}

export const DetailSection = ({ title, icon: Icon, children }: DetailSectionProps) => (
  <div className="border border-gray-200 rounded-xl overflow-hidden">
    <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
      <Icon className="text-primary-500" size={18} />
      <SectionTitle as="h4" className="text-sm font-semibold text-gray-900">{title}</SectionTitle>
    </div>
    <div className="p-4 space-y-3">{children}</div>
  </div>
);


interface DetailRowProps {
  label: string;
  value: string | number | undefined;
  highlight?: boolean;
}

export const DetailRow = ({ label, value, highlight }: DetailRowProps) => (
  <div className="flex items-start justify-between gap-4">
    <span className="text-sm font-medium text-gray-500 shrink-0">{label}:</span>
    <span
      className={`text-sm font-semibold text-right ${
        highlight ? 'text-primary-600 font-bold' : 'text-gray-900'
      }`}
    >
      {value ?? '-'}
    </span>
  </div>
);


interface TransactionDataSectionProps {
  transaction: SalesTransaction;
}

export const TransactionDataSection = ({ transaction }: TransactionDataSectionProps) => (
  <DetailSection title="ข้อมูลธุรกรรมหลัก" icon={TbFileText}>
    <DetailRow label="เลขที่เอกสาร" value={transaction.invoice_no} />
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
        value={transaction.premiums.additional_premiums.map(p => p.name).join(', ')}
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
    <DetailRow label="ชื่อลูกค้า" value={transaction.crm.customer_name} />
    <DetailRow label="เบอร์โทรศัพท์" value={transaction.crm.customer_phone} />
    <DetailRow label="พนักงานขาย" value={transaction.crm.salesperson_name} />
    {transaction.crm.referral_broker_id && (
      <DetailRow label="รหัสผู้แนะนำ" value={transaction.crm.referral_broker_id} />
    )}
  </DetailSection>
);
