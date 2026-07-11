import { TbCash, TbFolder, TbReceipt, TbReportMoney } from 'react-icons/tb'
import { BodyText } from '@/components/data-display/Typography'

interface PaymentToolsButtonsProps {
  onOpenDeposit?: () => void
  onOpenOtherDebtor?: () => void
  onOpenAd: () => void
  onOpenPayment: () => void
  onOpenOutstanding: () => void
  onOpenVat: () => void
  onOpenTaxInvoice: () => void
  activeTool?: 'payment' | 'deposit' | 'other_debtor'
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
  onOpenDeposit,
  onOpenOtherDebtor,
  onOpenAd,
  onOpenPayment,
  onOpenOutstanding,
  onOpenVat,
  onOpenTaxInvoice,
  activeTool = 'payment',
}: PaymentToolsButtonsProps) => (
  <>
    {onOpenDeposit && (
      <ToolButton
        icon={TbCash}
        title="บันทึกรับเงินมัดจำ"
        subtitle="บันทึกรับเงินมัดจำจากลูกหนี้"
        onClick={onOpenDeposit}
        disabled={activeTool === 'deposit'}
      />
    )}
    {onOpenOtherDebtor && (
      <div className="mt-2">
        <ToolButton
          icon={TbFolder}
          title="บันทึกตั้งลูกหนี้อื่น"
          subtitle="บันทึกตั้งยอดค้างชำระลูกหนี้อื่น"
          onClick={onOpenOtherDebtor}
          disabled={activeTool === 'other_debtor'}
        />
      </div>
    )}
    <div className={onOpenDeposit || onOpenOtherDebtor ? 'mt-4 pt-4 border-t border-zinc-200' : ''}>
      <ToolButton
        icon={TbReportMoney}
        title="AD"
        subtitle="สอบถามลูกหนี้ค้างชำระอื่นๆ"
        onClick={onOpenAd}
        disabled={activeTool !== 'payment'}
      />
    </div>
    <ToolButton
      icon={TbCash}
      title="การชำระ"
      subtitle="List การชำระค่างวดตามใบรับชั่วคราว"
      onClick={onOpenPayment}
      disabled={activeTool !== 'payment'}
    />
    <div className="mt-2">
      <ToolButton
        icon={TbReceipt}
        title="ยอดค้าง"
        subtitle="รายละเอียดการค้างชำระ"
        onClick={onOpenOutstanding}
        disabled={activeTool !== 'payment'}
      />
    </div>
    <div className="mt-2">
      <ToolButton
        icon={TbReceipt}
        title="VAT"
        subtitle="แก้ไขอัตราภาษีในตารางสัญญา"
        onClick={onOpenVat}
        disabled={activeTool !== 'payment'}
      />
    </div>
    <div className="mt-2">
      <ToolButton
        icon={TbReceipt}
        title="ใบกำกับ"
        subtitle="จัดการใบกำกับภาษี"
        onClick={onOpenTaxInvoice}
        disabled={activeTool !== 'payment'}
      />
    </div>
  </>
)
