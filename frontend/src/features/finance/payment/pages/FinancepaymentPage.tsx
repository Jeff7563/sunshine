import { useEffect } from 'react'
import { usePaymentForm } from '../hooks/usePaymentForm'
import { PaymentForm } from '../components/PaymentForm/PaymentForm'
import { PaymentDashboard } from '../components/PaymentForm/PaymentDashboard'
import { DepositForm } from '../components/PaymentForm/DepositForm'
import { OtherDebtorForm } from '../components/PaymentForm/OtherDebtorForm'
import { generatePaymentRefNo, generateReceiptNo } from '../constants'

const FinancePaymentPage = () => {
  const formState = usePaymentForm()
  const { viewMode, items, formData, setPatch, setViewMode } = formState

  useEffect(() => {
    if (viewMode === 'form' && !formData.payment_ref_no) {
      setPatch({
        payment_ref_no: generatePaymentRefNo(items.map((i) => i.payment_ref_no)),
        receipt_no: generateReceiptNo(formData.branch_code, items.map((i) => i.receipt_no)),
      })
    }
  }, [viewMode, formData.payment_ref_no, formData.branch_code, items, setPatch])

  if (viewMode === 'form') {
    return <PaymentForm formState={formState} />
  }

  if (viewMode === 'deposit_form') {
    return <DepositForm onBack={() => setViewMode('dashboard')} onNavigate={setViewMode} />
  }

  if (viewMode === 'other_debtor_form') {
    return <OtherDebtorForm onBack={() => setViewMode('dashboard')} onNavigate={setViewMode} />
  }

  return <PaymentDashboard formState={formState} />
}

export default FinancePaymentPage
