import { useState } from 'react';

export const useSalesOrderForm = () => {
  const [viewMode, setViewMode] = useState<'dashboard' | 'sales_form'>('dashboard');
  const [activeTab, setActiveTab] = useState<'customer' | 'accessories' | 'pricing' | 'activities' | 'insurance' | 'payment'>('customer');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);

  // Modals state
  const [modals, setModals] = useState({
    branch: false,
    customer: false,
    booking: false,
    quotation: false,
    chassis: false,
    paymentMethod: false,
    salesperson: false,
    salesActivity: false,
    referrer: false,
    prefix: false,
  });

  const setModal = (key: keyof typeof modals, open: boolean) => {
    setModals((prev) => ({ ...prev, [key]: open }));
  };

  const [customerDetailOpen, setCustomerDetailOpen] = useState(false);
  const [chassisDetailOpen, setChassisDetailOpen] = useState(false);
  const [cashPaymentOpen, setCashPaymentOpen] = useState(false);
  const [pricingDetailOpen, setPricingDetailOpen] = useState(false);
  const [cashPaymentRowIdx, setCashPaymentRowIdx] = useState<number | null>(null);

  return {
    viewMode,
    setViewMode,
    activeTab,
    setActiveTab,
    editingId,
    setEditingId,
    modals,
    setModal,
    customerDetailOpen,
    setCustomerDetailOpen,
    chassisDetailOpen,
    setChassisDetailOpen,
    cashPaymentOpen,
    setCashPaymentOpen,
    pricingDetailOpen,
    setPricingDetailOpen,
    cashPaymentRowIdx,
    setCashPaymentRowIdx,
    isTransactionActive,
    setIsTransactionActive
  };
};
