import { TbCash, TbReceipt, TbReportMoney } from 'react-icons/tb'
import { BodyText } from '@/components/data-display/Typography'

interface PaymentToolsButtonsProps {
  onOpenAd: () => void
  onOpenPayment: () => void
  onOpenOutstanding: () => void
  onOpenVat: () => void
  onOpenTaxInvoice: () => void
}

const ToolButton = ({
  icon: Icon,
  title,
  subtitle,
  onClick,
  disabled,
}: {
  icon: typeof TbReportMoney
  title: string
  subtitle: string
  onClick?: () => void
  disabled?: boolean
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-zinc-200 disabled:hover:bg-transparent"
  >
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
        <Icon size={18} />
      </div>
      <div>
        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">
          {title}
        </BodyText>
        <BodyText as="p" className="text-[11px] text-zinc-500">
          {subtitle}
        </BodyText>
      </div>
    </div>
  </button>
)

/** ปุ่มเครื่องมือแถบซ้าย — โครง UI ตาม premiums/receive */
export const PaymentToolsButtons = ({
  onOpenAd,
  onOpenPayment,
  onOpenOutstanding,
  onOpenVat,
  onOpenTaxInvoice,
}: PaymentToolsButtonsProps) => (
  <>
    <ToolButton
      icon={TbReportMoney}
      title="AD"
      subtitle="สอบถามลูกหนี้ค้างชำระอื่นๆ"
      onClick={onOpenAd}
    />
    <ToolButton
      icon={TbCash}
      title="การชำระ"
      subtitle="List การชำระค่างวดตามใบรับชั่วคราว"
      onClick={onOpenPayment}
    />
    <div className="mt-2">
      <ToolButton
        icon={TbReceipt}
        title="ยอดค้าง"
        subtitle="รายละเอียดการค้างชำระ"
        onClick={onOpenOutstanding}
      />
    </div>
    <div className="mt-2">
      <ToolButton icon={TbReceipt} title="VAT" subtitle="แก้ไขอัตราภาษีในตารางสัญญา" onClick={onOpenVat} />
    </div>
    <div className="mt-2">
      <ToolButton
        icon={TbReceipt}
        title="ใบกำกับ"
        subtitle="จัดการใบกำกับภาษี"
        onClick={onOpenTaxInvoice}
      />
    </div>
  </>
)
