import { MdOutlinePayment } from 'react-icons/md'
import { StepFormLayout } from '@/components'
import { SalesStickyFormHeader } from '@/features/sales/components'
import { TopSection } from './TopSection'
import { PaymentDetailSection } from './PaymentDetailSection'
import { PaymentLinesSection } from './PaymentLinesSection'
import { OutstandingBalanceModal } from './OutstandingBalanceModal'
import { PaymentTaxInvoiceModal } from './PaymentTaxInvoiceModal'
import { OutstandingDebtorModal } from './OutstandingDebtorModal'
import { ContractVatModal } from './ContractVatModal'
import { InstallmentPaymentListModal } from './InstallmentPaymentListModal'
import { PaymentLookupModals } from './PaymentLookupModals'
import { PaymentToolsButtons } from './PaymentToolsButtons'
import type { PaymentFormState } from '../../view/usePaymentForm'

interface PaymentFormProps {
  formState: PaymentFormState
  onBack?: () => void
}

export const PaymentForm = ({ formState, onBack }: PaymentFormProps) => {
  const {
    formData,
    editingId,
    handleNew,
    handleSave,
    recorderName,
    setViewMode,
    modals,
    setModalOpen,
    loadOutstandingForCustomer,
    loadContractVatSchedule,
    loadContractOutstandingDetail,
    loadTaxInvoiceLines,
  } = formState

  const openAdInquiry = () => {
    if (formData.customer_id) {
      loadOutstandingForCustomer(formData.customer_id)
    }
    setModalOpen('adInquiry', true)
  }

  const openPaymentList = () => {
    setModalOpen('paymentList', true)
  }

  const openVatSchedule = () => {
    const contractNo = formData.payment_lines[0]?.contract_no
    loadContractVatSchedule(contractNo || undefined)
    setModalOpen('vatSchedule', true)
  }

  const openOutstandingBalance = () => {
    const contractNo = formData.payment_lines[0]?.contract_no
    loadContractOutstandingDetail(contractNo || undefined)
    setModalOpen('outstandingBalance', true)
  }

  const openTaxInvoice = () => {
    loadTaxInvoiceLines()
    setModalOpen('taxInvoice', true)
  }

  const goBack = () => {
    if (onBack) {
      onBack()
      return
    }
    setViewMode('dashboard')
  }

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <StepFormLayout
        collapsibleSidebar={true}
        tools={
          <PaymentToolsButtons
            onOpenDeposit={() => setViewMode('deposit_form')}
            onOpenOtherDebtor={() => setViewMode('other_debtor_form')}
            onOpenAd={openAdInquiry}
            onOpenPayment={openPaymentList}
            onOpenOutstanding={openOutstandingBalance}
            onOpenVat={openVatSchedule}
            onOpenTaxInvoice={openTaxInvoice}
            activeTool="payment"
          />
        }
        header={
          <SalesStickyFormHeader
            title="รับชำระค่าต่างๆ (การเงิน)"
            icon={MdOutlinePayment}
            onBack={goBack}
            onInquiry={goBack}
            onCancel={goBack}
            onNew={handleNew}
            newLabel="เพิ่มรายการใหม่"
            notifySave={{
              triggerId: 'btn-finance-payment-save',
              editingId,
              onCancel: goBack,
              onSubmit: () => handleSave(goBack),
              formData,
            }}
            docNo={formData.payment_ref_no || 'รอสร้างอัตโนมัติ'}
            docLabel="ใบรับชั่วคราว"
            recorderName={recorderName}
            recordDate={formData.payment_date || '-'}
            saveLabel="บันทึก"
          />
        }
      >
        <div className="flex flex-col h-full bg-white relative rounded-xl shadow-sm border border-zinc-200">
          <TopSection formState={formState} />

          <div className="border-t border-zinc-100">
            <div className="px-6 py-3 bg-gray-50/80 border-b border-zinc-100">
              <h2 className="text-sm font-bold text-zinc-800">รายละเอียดการชำระ</h2>
            </div>
            <PaymentDetailSection formState={formState} />
          </div>

          <div className="border-t border-zinc-100 bg-gray-50/30">
            <PaymentLinesSection formState={formState} />
          </div>
        </div>
      </StepFormLayout>

      <PaymentLookupModals formState={formState} />
      <OutstandingDebtorModal
        formState={formState}
        open={Boolean(modals.adInquiry)}
        onClose={() => setModalOpen('adInquiry', false)}
      />
      <InstallmentPaymentListModal
        formState={formState}
        open={Boolean(modals.paymentList)}
        onClose={() => setModalOpen('paymentList', false)}
      />
      <ContractVatModal
        formState={formState}
        open={Boolean(modals.vatSchedule)}
        onClose={() => setModalOpen('vatSchedule', false)}
      />
      <OutstandingBalanceModal
        formState={formState}
        open={Boolean(modals.outstandingBalance)}
        onClose={() => setModalOpen('outstandingBalance', false)}
      />
      <PaymentTaxInvoiceModal
        formState={formState}
        open={Boolean(modals.taxInvoice)}
        onClose={() => setModalOpen('taxInvoice', false)}
      />
    </div>
  )
}
