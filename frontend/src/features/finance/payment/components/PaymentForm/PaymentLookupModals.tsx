import { useMemo } from 'react'
import { LookupModal } from '@/features/stock/components'
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch'
import {
  BANK_OPTIONS,
  MOCK_CUSTOMERS,
  PAYMENT_METHOD_OPTIONS,
} from '../../constants'
import type { PaymentFormState } from '../../hooks/usePaymentForm'

export const PaymentLookupModals = ({ formState }: { formState: PaymentFormState }) => {
  const { modals, setModalOpen, setPatch, loadOutstandingForCustomer } = formState
  const { items: branches } = useSetupBranch()

  const branchOptions = useMemo(
    () =>
      branches.map((b) => ({
        code: b.branch_code || String(b.branch_id),
        name: b.branch_name,
        id: String(b.branch_id),
      })),
    [branches],
  )

  return (
    <>
      <LookupModal
        open={Boolean(modals.branch)}
        title="เลือกสาขาที่รับชำระ"
        columns={[
          { key: 'code', label: 'รหัสสาขา', width: '120px' },
          { key: 'name', label: 'ชื่อสาขา', width: '320px' },
        ]}
        data={branchOptions}
        onClose={() => setModalOpen('branch', false)}
        onSelect={(row) => {
          setPatch({
            branch_id: String((row as { id?: string }).id || row.code),
            branch_code: String(row.code),
            branch_name: String(row.name),
          })
          setModalOpen('branch', false)
        }}
        selectOnRowClick
      />

      <LookupModal
        open={Boolean(modals.customer)}
        title="เลือกลูกค้า"
        columns={[
          { key: 'code', label: 'รหัสลูกค้า', width: '160px' },
          { key: 'name', label: 'ชื่อลูกค้า', width: '320px' },
        ]}
        data={MOCK_CUSTOMERS}
        onClose={() => setModalOpen('customer', false)}
        onSelect={(row) => {
          const customerId = String(row.code)
          setPatch({
            customer_id: customerId,
            customer_name: String(row.name),
          })
          loadOutstandingForCustomer(customerId)
          setModalOpen('customer', false)
        }}
        selectOnRowClick
      />

      <LookupModal
        open={Boolean(modals.paymentMethod)}
        title="เลือกวิธีชำระเงิน"
        columns={[
          { key: 'methodCode', label: 'รหัส', width: '100px' },
          { key: 'name', label: 'ชำระโดย', width: '280px' },
        ]}
        data={PAYMENT_METHOD_OPTIONS}
        onClose={() => setModalOpen('paymentMethod', false)}
        onSelect={(row) => {
          const option = PAYMENT_METHOD_OPTIONS.find((o) => o.methodCode === row.methodCode)
          if (!option) return
          setPatch({
            payment_method: option.code,
            payment_method_code: option.methodCode,
            payment_method_name: option.name,
          })
          setModalOpen('paymentMethod', false)
        }}
        selectOnRowClick
      />

      <LookupModal
        open={Boolean(modals.bank)}
        title="เลือกธนาคาร"
        columns={[
          { key: 'code', label: 'รหัส', width: '120px' },
          { key: 'name', label: 'ธนาคาร', width: '280px' },
        ]}
        data={BANK_OPTIONS}
        onClose={() => setModalOpen('bank', false)}
        onSelect={(row) => {
          setPatch({
            cheque_bank_code: String(row.code),
            cheque_bank: String(row.name),
          })
          setModalOpen('bank', false)
        }}
        selectOnRowClick
      />
    </>
  )
}
