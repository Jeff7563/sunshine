import { useMemo, useState } from 'react';
import type { SalesOrderFormData, SalesOrderGiftItem, SalesOrderSummary } from '../types';

const MOCK_GIFTS: SalesOrderGiftItem[] = [
  { id: 1, name: 'หมวกกันน็อก', quantity: 1, unitPrice: 0 },
  { id: 2, name: 'เสื้อกันฝน', quantity: 1, unitPrice: 0 },
];

const INITIAL_FORM: SalesOrderFormData = {
  customerCode: 'CUST-0001',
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

export const useSalesOrder = () => {
  const [formData, setFormData] = useState<SalesOrderFormData>(INITIAL_FORM);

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
    setFormData(INITIAL_FORM);
  };

  const submitOrder = () => {
    return {
      ...formData,
      summary,
      submittedAt: new Date().toISOString(),
    };
  };

  return {
    formData,
    summary,
    setField,
    setGiftItem,
    addGiftItem,
    removeGiftItem,
    resetForm,
    submitOrder,
  };
};
