import { useMemo, useState } from 'react';
import type {
  SalesAccessoryItem,
  SalesOrderFormData,
  SalesOrderGiftItem,
  SalesOrderSummary,
} from '../types';

const MOCK_GIFTS: SalesOrderGiftItem[] = [
  { id: 1, name: 'หมวกกันน็อก', quantity: 1, unitPrice: 0 },
  { id: 2, name: 'เสื้อกันฝน', quantity: 1, unitPrice: 0 },
];

type SalesOrderListItem = SalesOrderFormData &
  Pick<SalesOrderSummary, 'netVehiclePrice' | 'balance'> & {
    id: number;
    status: 'pending' | 'completed' | 'cancelled';
  };

const INITIAL_FORM: SalesOrderFormData = {
  accessories: [],
  branch_id: 0,
  salesPersonId: '',
  salesPersonName: '',
  salesDate: new Date().toISOString().split('T')[0] ?? '',
  contractDate: new Date().toISOString().split('T')[0] ?? '',
  bookingNo: '',
  creditApprovalNo: '',
  quotationNo: '',
  customerId: '',
  prefix: '',
  licensePlate: '',
  firstName: '',
  lastName: '',
  vatRate: 7,
  saleType: 'cash',
  vatType: 'include',
  paymentMethod: '',
  printAddress: '1',
  cashDiscount: 0,
  invoiceNumber: '',
  invoiceDate: '',
  creditTerm: 0,
  dueDate: '',
  salespersonId: '',
  salespersonName: '',
  externalCommission: 0,
  giftValue: 0,
  otherExpenses: 0,
  debitNoteNo: '',
  debitNoteAmount: 0,
  debitNoteDate: '',
  referrerId: '',
  referrerName: '',
  referrer: '',
  referrerCommission: 0,
  salespersonCommission: 0,
  releaseDocumentNo: '',
  releaseDate: '',
  prorateDocumentNo: '',
  insurancePolicyNo: '',
  customerCode: 'CUST-0001',
  insuranceDocumentNo: '',
  prorateAmount: 0,
  prorateCost: 0,
  insuranceAmount: 0,
  insuranceCost: 0,
  paymentItems: [
    { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 },
  ],
  customerName: 'สมชาย ใจดี',
  customerPhone: '0890000000',
  productCode: 'MC-HONDA-W125',
  productName: 'Honda Wave 125i',
  chassisNo: 'JH2SCV1234TK00001',
  color: 'แดง-ดำ',
  gifts: MOCK_GIFTS,
  vehiclePrice: 58500,
  discount: 1500,
  downPayment: 10000,
  salesActivity: 'หน้าร้าน',
  saleDocumentNo: 'SO-2026-0001',
  idCardReceived: true,
  contractSigned: false,
  hasInsurance: true,
  insurancePremium: 1500,
  hasCompulsory: true,
  compulsoryPremium: 645,
  paidAmount: 12000,
  remark: '',
};

const mapToListItem = (
  payload: SalesOrderFormData,
  id: number,
  status: SalesOrderListItem['status'],
): SalesOrderListItem => {
  const accessoryTotal = (payload.accessories ?? []).reduce(
    (sum: number, a: SalesAccessoryItem) => sum + (a.unit_price * a.quantity - a.discount),
    0,
  );
  const netVehiclePrice = (payload.vehiclePrice ?? 0) + accessoryTotal - (payload.cashDiscount ?? 0);
  const paidFromItems = (payload.paymentItems ?? []).reduce(
    (sum: number, item: any) => sum + ((item.amount ?? 0) - (item.discount ?? 0)),
    0,
  );

  return {
    ...payload,
    id,
    status,
    netVehiclePrice,
    balance: Math.max(netVehiclePrice - paidFromItems, 0),
  };
};

export const useSalesOrder = () => {
  const [formData, setFormData] = useState<SalesOrderFormData>(INITIAL_FORM);
  const [items, setItems] = useState<SalesOrderListItem[]>([
    mapToListItem(INITIAL_FORM, 1, 'pending'),
  ]);

  const summary = useMemo<SalesOrderSummary>(() => {
    const giftTotal = formData.gifts.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    const netVehiclePrice = formData.vehiclePrice - formData.discount;
    const insuranceTotal =
      (formData.hasInsurance ? formData.insurancePremium : 0) +
      (formData.hasCompulsory ? formData.compulsoryPremium : 0);
    const totalDue = netVehiclePrice + giftTotal + insuranceTotal - formData.downPayment;
    const balance = totalDue - formData.paidAmount;

    return { giftTotal, netVehiclePrice, insuranceTotal, totalDue, balance };
  }, [formData]);

  const setField = <K extends keyof SalesOrderFormData>(
    key: K,
    value: SalesOrderFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const setGiftItem = (
    id: number,
    patch: Partial<Omit<SalesOrderGiftItem, 'id'>>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      gifts: prev.gifts.map((gift) => (gift.id === id ? { ...gift, ...patch } : gift)),
    }));
  };

  const addGiftItem = () => {
    setFormData((prev) => ({
      ...prev,
      gifts: [
        ...prev.gifts,
        {
          id: Date.now(),
          name: '',
          quantity: 1,
          unitPrice: 0,
        },
      ],
    }));
  };

  const removeGiftItem = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      gifts: prev.gifts.filter((gift) => gift.id !== id),
    }));
  };

  const resetForm = () => {
    setFormData({ ...INITIAL_FORM, paymentItems: [{ id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 }] });
  };

  const submitOrder = () => {
    return {
      ...formData,
      summary,
      submittedAt: new Date().toISOString(),
    };
  };

  const addItem = (payload: SalesOrderFormData) => {
    setItems((prev) => [...prev, mapToListItem(payload, Date.now(), 'pending')]);
  };

  const updateItem = (id: number, payload: SalesOrderFormData) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? mapToListItem(payload, id, item.status) : item)),
    );
  };

  const deleteItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const completeItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'completed' } : item)),
    );
  };

  return {
    formData,
    summary,
    items,
    setField,
    setGiftItem,
    addGiftItem,
    removeGiftItem,
    resetForm,
    submitOrder,
    addItem,
    updateItem,
    deleteItem,
    completeItem,
  };
};
