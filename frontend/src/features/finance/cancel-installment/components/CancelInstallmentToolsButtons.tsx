import { TbListDetails, TbSearch, TbCancel } from 'react-icons/tb'
import { BodyText } from '@/components/data-display/Typography'

interface CancelInstallmentToolsButtonsProps {
  onShowCancelList?: () => void
  onInquiry?: () => void
  onCancelPayment?: () => void
}

const ToolButton = ({
  icon: Icon,
  title,
  subtitle,
  onClick,
  disabled,
}: {
  icon: any
  title: string
  subtitle: string
  onClick?: () => void
  disabled?: boolean
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-zinc-200 disabled:hover:bg-transparent mb-2"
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

export const CancelInstallmentToolsButtons = ({
  onShowCancelList,
  onInquiry,
  onCancelPayment,
}: CancelInstallmentToolsButtonsProps) => (
  <>
    <ToolButton
      icon={TbListDetails}
      title="แสดงรายการยกเลิก"
      subtitle="ตรวจสอบรายการที่ยกเลิกแล้ว"
      onClick={onShowCancelList}
    />
    <ToolButton
      icon={TbSearch}
      title="20 สอบถาม"
      subtitle="สอบถามข้อมูลเพิ่มเติม"
      onClick={onInquiry}
    />
    <ToolButton
      icon={TbCancel}
      title="ยกเลิกการรับชำระ"
      subtitle="ดำเนินการยกเลิกรับชำระ"
      onClick={onCancelPayment}
    />
  </>
)
