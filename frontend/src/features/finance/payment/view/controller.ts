import { useMemo, useState, useCallback } from 'react'
import { Alert } from '@/utils/alerts/sweetalert'
import { useAuth } from '@/regionAPI/auth/useAuth'
import {
  generatePaymentRefNo,
  generateReceiptNo,
  MOCK_OUTSTANDING_BY_CUSTOMER,
  outstandingToPaymentLine,
  calcLineNet,
  PAYMENT_ITEM_OPTIONS,
  getMockContractVatSchedule,
  calcVatFromTotal,
  getMockContractOutstandingDetail,
  buildTaxInvoiceLines,
  generateInvoiceNo,
} from '../constants'
import type {
  ContractOutstandingDetail,
  ContractVatScheduleItem,
  OutstandingDebtItem,
  PaymentFormData,
  PaymentItem,
  PaymentLine,
  PaymentTaxInvoiceLine,
} from '../type'
import { createEmptyPaymentForm, createEmptyPaymentLine } from '../type'

export type PaymentViewMode = 'dashboard' | 'form' | 'deposit_form' | 'other_debtor_form'

export const usePaymentForm = () => {
  const { account } = useAuth()
  const [viewMode, setViewMode] = useState<PaymentViewMode>('dashboard')
  const [items, setItems] = useState<PaymentItem[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState<PaymentFormData>(createEmptyPaymentForm())
  const [newLine, setNewLine] = useState<Omit<PaymentLine, 'id'>>(createEmptyPaymentLine())
  const [outstandingDebts, setOutstandingDebts] = useState<OutstandingDebtItem[]>([])
  const [selectedOutstandingId, setSelectedOutstandingIdState] = useState<number | null>(null)
  const [vatSchedule, setVatSchedule] = useState<ContractVatScheduleItem[]>([])
  const [outstandingDetail, setOutstandingDetail] = useState<ContractOutstandingDetail | null>(null)
  const [taxInvoiceLines, setTaxInvoiceLines] = useState<PaymentTaxInvoiceLine[]>([])
  const [modals, setModals] = useState<Record<string, boolean>>({
    branch: false,
    customer: false,
    paymentMethod: false,
    bank: false,
    adInquiry: false,
    paymentList: false,
    vatSchedule: false,
    outstandingBalance: false,
    taxInvoice: false,
  })

  const setModalOpen = (key: string, open: boolean) =>
    setModals((prev) => ({ ...prev, [key]: open }))

  const setField = <K extends keyof PaymentFormData>(key: K, value: PaymentFormData[K]) =>
    setFormData((prev) => ({ ...prev, [key]: value }))

  const setPatch = (patch: Partial<PaymentFormData>) =>
    setFormData((prev) => ({ ...prev, ...patch }))

  const recorderName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'ผู้ใช้งาน'
    : 'ผู้ใช้งาน'

  const totalNet = useMemo(
    () => formData.payment_lines.reduce((sum, line) => sum + line.net, 0),
    [formData.payment_lines],
  )

  const totalWithholdingTax = useMemo(
    () => formData.payment_lines.reduce((sum, line) => sum + line.withholding_tax, 0),
    [formData.payment_lines],
  )

  const grandNet = totalNet

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.payment_ref_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.customer_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.receipt_no.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [items, searchTerm],
  )

  const setNewLineField = <K extends keyof Omit<PaymentLine, 'id'>>(key: K, value: Omit<PaymentLine, 'id'>[K]) => {
    setNewLine((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'pay_item_code') {
        const item = PAYMENT_ITEM_OPTIONS.find((opt) => opt.code === value)
        if (item) next.description = item.name
      }
      if (
        key === 'amount_paid' ||
        key === 'discount' ||
        key === 'fine_amount' ||
        key === 'fine_discount' ||
        key === 'withholding_tax'
      ) {
        next.net = calcLineNet(next)
      }
      return next
    })
  }

  const setNewLineNumber = (key: keyof Omit<PaymentLine, 'id'>, raw: string) => {
    const value = raw === '' ? 0 : Number(raw)
    setNewLineField(key, Number.isFinite(value) ? value : 0)
  }

  const addPaymentLine = async () => {
    if (!newLine.pay_item_code.trim()) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสชำระค่า')
      return
    }

    const trimmedCode = newLine.pay_item_code.trim()
    const outstanding = outstandingDebts.find((d) => d.pay_item_code === trimmedCode)
    const base = outstanding ? outstandingToPaymentLine(outstanding) : { ...newLine }

    const net = calcLineNet(base)
    const line: PaymentLine = {
      ...base,
      id: Date.now(),
      pay_item_code: trimmedCode,
      description: newLine.description.trim() || base.description || trimmedCode,
      net,
    }

    setFormData((prev) => {
      const payment_lines = [...prev.payment_lines, line]
      return {
        ...prev,
        payment_lines,
        amount_paid: payment_lines.reduce((sum, l) => sum + l.net, 0),
      }
    })
    setNewLine(createEmptyPaymentLine())
  }

  const removePaymentLine = (id: number) => {
    setFormData((prev) => {
      const payment_lines = prev.payment_lines.filter((line) => line.id !== id)
      return {
        ...prev,
        payment_lines,
        amount_paid: payment_lines.reduce((sum, l) => sum + l.net, 0),
      }
    })
  }

  const applyAllOutstandingToLines = useCallback((debts: OutstandingDebtItem[]) => {
    const lines = debts.map(outstandingToPaymentLine)
    setFormData((prev) => ({
      ...prev,
      payment_lines: lines,
      amount_paid: lines.reduce((sum, line) => sum + line.net, 0),
    }))
  }, [])

  const loadOutstandingForCustomer = useCallback(
    (customerId: string) => {
      const debts = MOCK_OUTSTANDING_BY_CUSTOMER[customerId] || []
      setOutstandingDebts(debts)
      setSelectedOutstandingIdState(debts[0]?.id ?? null)
      applyAllOutstandingToLines(debts)
    },
    [applyAllOutstandingToLines],
  )

  const loadContractVatSchedule = useCallback((contractNo?: string) => {
    setVatSchedule(getMockContractVatSchedule(contractNo))
  }, [])

  const loadContractOutstandingDetail = useCallback((contractNo?: string) => {
    setOutstandingDetail(getMockContractOutstandingDetail(contractNo))
  }, [])

  const loadTaxInvoiceLines = useCallback(() => {
    setTaxInvoiceLines((prev) => {
      const defaultNo =
        formData.invoice_no ||
        generateInvoiceNo(
          formData.branch_code,
          items.map((i) => i.invoice_no).concat(prev.map((l) => l.invoice_no)),
        )
      const defaultDate = formData.invoice_date || formData.payment_date || ''
      return buildTaxInvoiceLines(formData.payment_lines, defaultNo, defaultDate)
    })
  }, [formData, items])

  const updateTaxInvoiceLine = useCallback(
    (id: number, patch: Partial<PaymentTaxInvoiceLine>) => {
      setTaxInvoiceLines((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))
    },
    [],
  )

  const applyTaxInvoiceToForm = useCallback(() => {
    const primary = taxInvoiceLines[0]
    if (!primary) return
    setFormData((prev) => ({
      ...prev,
      invoice_no: primary.invoice_no || prev.invoice_no,
      invoice_date: primary.invoice_date || prev.invoice_date,
    }))
  }, [taxInvoiceLines])

  const updateVatScheduleItem = useCallback(
    (id: number, patch: Partial<ContractVatScheduleItem>) => {
      setVatSchedule((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item
          const next = { ...item, ...patch }
          if ('vat_percent' in patch || 'total_amount' in patch) {
            const calc = calcVatFromTotal(next.total_amount, next.vat_percent)
            next.base_amount = calc.base_amount
            next.vat_amount = calc.vat_amount
          }
          return next
        }),
      )
    },
    [],
  )

  const setSelectedOutstandingId = useCallback(
    (id: number | null) => {
      setSelectedOutstandingIdState(id)
      if (id === null) {
        applyAllOutstandingToLines(outstandingDebts)
        return
      }
      const item = outstandingDebts.find((d) => d.id === id)
      if (!item) return
      const line = outstandingToPaymentLine(item)
      setFormData((prev) => ({
        ...prev,
        payment_lines: [line],
        amount_paid: line.net,
      }))
    },
    [outstandingDebts, applyAllOutstandingToLines],
  )

  const resetForm = () => {
    setFormData(createEmptyPaymentForm())
    setNewLine(createEmptyPaymentLine())
    setOutstandingDebts([])
    setSelectedOutstandingIdState(null)
    setEditingId(null)
  }

  const handleNew = async () => {
    const proceed = () => {
      const refNo = generatePaymentRefNo(items.map((i) => i.payment_ref_no))
      const receiptNo = generateReceiptNo('', items.map((i) => i.receipt_no))
      resetForm()
      setFormData((prev) => ({
        ...prev,
        payment_ref_no: refNo,
        receipt_no: receiptNo,
        cashier_code: account?.acc_user || '',
      }))
      setViewMode('form')
    }

    if (editingId || formData.payment_lines.length > 0) {
      const result = await Alert.confirm(
        'เริ่มรายการใหม่?',
        'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด',
      )
      if (result.isConfirmed) proceed()
      return
    }

    proceed()
  }

  const openEdit = (id: number) => {
    const item = items.find((i) => i.id === id)
    if (!item) return
    setEditingId(id)
    setFormData({
      payment_ref_no: item.payment_ref_no,
      document_no: item.document_no,
      document_type: item.document_type,
      payment_date: item.payment_date,
      branch_id: String(item.branch_id),
      branch_code: item.branch_code,
      branch_name: item.branch_name,
      customer_id: item.customer_id,
      customer_name: item.customer_name,
      prefix: item.prefix,
      first_name: item.first_name,
      last_name: item.last_name,
      payment_method: item.payment_method,
      payment_method_code: item.payment_method_code,
      payment_method_name: item.payment_method_name,
      amount_due: item.amount_due,
      amount_paid: item.amount_paid,
      amount_change: item.amount_change,
      cheque_no: item.cheque_no,
      cheque_bank: item.cheque_bank,
      cheque_bank_code: item.cheque_bank_code,
      cheque_date: item.cheque_date,
      cheque_bank_branch: item.cheque_bank_branch,
      transfer_ref: item.transfer_ref,
      card_ref: item.card_ref,
      receipt_no: item.receipt_no,
      receipt_date: item.receipt_date,
      invoice_no: item.invoice_no,
      invoice_date: item.invoice_date,
      cashier_code: item.cashier_code,
      remark: item.remark,
      withholding_tax: item.withholding_tax,
      payment_lines: item.payment_lines || [],
    })
    setViewMode('form')
    if (item.customer_id) {
      const debts = MOCK_OUTSTANDING_BY_CUSTOMER[item.customer_id] || []
      setOutstandingDebts(debts)
      setSelectedOutstandingIdState(debts[0]?.id ?? null)
    }
  }

  const handleSave = async (onSuccess?: () => void) => {
    if (!formData.branch_id) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาเลือกสาขาที่รับชำระ')
      return
    }
    if (!formData.customer_id) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาเลือกลูกค้า')
      return
    }
    if (formData.payment_lines.length === 0) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาเพิ่มรายการชำระค่า (key-in หรือเลือกจาก AD)')
      return
    }

    const payload: PaymentFormData = {
      ...formData,
      amount_paid: grandNet,
      withholding_tax: totalWithholdingTax,
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...payload,
                branch_id: Number(payload.branch_id),
                grand_total: grandNet,
              }
            : item,
        ),
      )
    } else {
      const newItem: PaymentItem = {
        id: Date.now(),
        ...payload,
        branch_id: Number(payload.branch_id),
        status: 'pending',
        grand_total: grandNet,
        created_by: recorderName,
        created_at: new Date().toLocaleString('th-TH'),
      }
      setItems((prev) => [newItem, ...prev])
    }

    await Alert.success('บันทึกสำเร็จ', 'บันทึกการรับชำระเรียบร้อยแล้ว')
    onSuccess?.()
  }

  const handleDelete = async (id: number) => {
    const result = await Alert.confirm('ยืนยันการยกเลิก', 'ต้องการยกเลิกรายการนี้?')
    if (result.isConfirmed) {
      setItems((prev) => prev.filter((i) => i.id !== id))
      await Alert.success('ยกเลิกแล้ว')
    }
  }

  const handleComplete = async (id: number) => {
    const result = await Alert.confirm('ยืนยันการปิดรายการ', 'ต้องการยืนยันการรับชำระนี้?')
    if (result.isConfirmed) {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'completed' } : i)))
      await Alert.success('สำเร็จ', 'ยืนยันการรับชำระเรียบร้อย')
    }
  }

  return {
    viewMode,
    setViewMode,
    items,
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    setField,
    setPatch,
    newLine,
    setNewLineField,
    setNewLineNumber,
    addPaymentLine,
    removePaymentLine,
    outstandingDebts,
    selectedOutstandingId,
    setSelectedOutstandingId,
    loadOutstandingForCustomer,
    vatSchedule,
    loadContractVatSchedule,
    updateVatScheduleItem,
    outstandingDetail,
    loadContractOutstandingDetail,
    taxInvoiceLines,
    loadTaxInvoiceLines,
    updateTaxInvoiceLine,
    applyTaxInvoiceToForm,
    modals,
    setModalOpen,
    recorderName,
    totalNet,
    totalWithholdingTax,
    grandNet,
    filteredItems,
    handleNew,
    openEdit,
    handleSave,
    handleDelete,
    handleComplete,
    resetForm,
  }
}

export type PaymentFormState = ReturnType<typeof usePaymentForm>
