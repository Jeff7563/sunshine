import { useState, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useStockCost } from '../hooks/useStockCost';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useDocumentGenerator } from '@/features/parameters/setup-number/hooks/useDocumentGenerator';
import { useStockReceive } from '@/features/stock/pd/stock-receive';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useEmployee } from '@/features/parameters/setup-organization/employees/hooks/useEmployee';
import { MOCK_CREDITORS as UI_CREDITORS } from '@/mocks/partners';
import { MOCK_STAFF as UI_STAFF } from '@/mocks/organization';
import type { StockCostItem, StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';

const emptyCostForm: StockCostFormData = {
  cost_code: '',
  receive_ref_no: '',
  record_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0,
  supplier_id: '',
  creditor_name: '',
  receiver_id: '',
  delivery_no: '',
  delivery_date: '',
  payment_type: 2, // 2 = Credit (Default as per spec)
  credit_days: 0,
  due_date: '',
  tax_invoice_no: '',
  tax_invoice_date: '',
  tax_received_date: '',
  vat_rate: 7,
  status: 'pending',
  note: '',
  amount_before_tax: 0,
  vat_amount: 0,
  total_amount_inc_tax: 0,
};

export const useStockCostForm = () => {
  const { items, fetchItems, addItem, updateItem, deleteItem, requestCancel } = useStockCost();
  const { items: branches } = useSetupBranch();
  const { items: receiveItems, fetchItems: fetchReceiveItems } = useStockReceive();
  const { data: employees } = useEmployee();
  const { account } = useAuth();

  // ?? Auto-fetch receive items for lookup
  useEffect(() => {
    fetchReceiveItems();
    fetchItems();
  }, [fetchReceiveItems, fetchItems]);
  
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';

  const { generateDocumentNumber } = useDocumentGenerator();

  // === UI State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'cost' | 'vehicles'>('cost');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedCostId, setSelectedCostId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');

  // Modals
  const [modals, setModals] = useState({
    branch: false,
    creditor: false,
    employee: false,
    taxReport: false,
    receive: false,
    void: false,
  });

  const setModalOpen = (key: keyof typeof modals, isOpen: boolean) => {
    setModals(p => ({ ...p, [key]: isOpen }));
  };

  // === Form State ===
  const [formData, setFormData] = useState<StockCostFormData>(() => ({ ...emptyCostForm, created_by: userName }));
  const [vehicleList, setVehicleList] = useState<CostVehicleItem[]>([]);

  // === Handlers ===
  const resetForm = () => {
    setFormData({ ...emptyCostForm, created_by: userName });
    setVehicleList([]);
    setEditingId(null);
    setActiveTab('cost');
  };

  // Logic: Auto Generate Cost ID if empty or branch changes
  useEffect(() => {
    if (isFormOpen && !editingId) {
      const branchInfo = branches.find(b => b.id === formData.branch_id);
      const branchCode = branchInfo?.branch_code || 'B01';
      const newId = generateDocumentNumber('SA', branchCode);
      
      // Update only if the branch code portion is different or it's empty
      if (!formData.cost_code || !formData.cost_code.startsWith(`${branchCode}-`)) {
        setFormData(prev => ({ ...prev, cost_code: newId }));
      }
    }
  }, [isFormOpen, editingId, formData.branch_id, branches, generateDocumentNumber]);

  const handleLookupReceive = (code?: string | any) => {
    const searchCode = typeof code === 'string' ? code : formData.receive_ref_no.trim();
    if (!searchCode) return;
    
    const found = receiveItems.find((r) => r.receive_id === searchCode);
    if (!found) {
      Alert.error('???????????', `?????????????????? ${searchCode}`);
      return;
    }

    setFormData((p) => ({
      ...p,
      receive_ref_no: found.receive_id,
      branch_id: found.branch_id,
      supplier_id: found.supplier_id,
      creditor_name: found.creditor_name,
      delivery_no: found.delivery_no || '',
      delivery_date: found.delivery_date || '',
      tax_invoice_no: found.invoice_no || '',
      tax_invoice_date: found.invoice_date || '',
      invoice_issuer_name: found.invoice_issuer_name || found.creditor_name,
    }));

    setVehicleList(
      found.vehicles.map((v) => ({
        id: v.id,
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand: v.brand,
        model_desc: (v as any).model_desc || (v as any).model || '',
        variant: (v as Record<string, any>).variant ?? '',
        product_type: (v as Record<string, any>).product_type ?? '',
        color: v.color,
        cc: (v as Record<string, any>).cc || v.engine_size,
        quantity: 1,
        cost_price: (v as Record<string, any>).cost_price || 0,
        sell_price_vat: v.sale_price_vat,
      }))
    );
    
    setActiveTab('vehicles');
  };

  const handleEdit = (item: StockCostItem) => {
    setSelectedCostId(item.id);
    setEditingId(item.id);
    setFormData({
      cost_code: item.cost_code,
      receive_ref_no: item.receive_ref_no,
      record_date: item.record_date,
      branch_id: item.branch_id,
      supplier_id: item.supplier_id,
      creditor_name: item.creditor_name,
      receiver_id: item.receiver_id ?? '',
      delivery_no: item.delivery_no ?? '',
      delivery_date: item.delivery_date ?? '',
      payment_type: item.payment_type || 2,
      credit_days: item.credit_days || 0,
      due_date: item.due_date || '',
      tax_invoice_no: item.tax_invoice_no || '',
      tax_invoice_date: item.tax_invoice_date || '',
      tax_received_date: item.tax_received_date || '',
      invoice_issuer_name: item.invoice_issuer_name || '',
      vat_rate: item.vat_rate || 7,
      status: item.status,
      note: item.note ?? '',
      cancel_reason: item.cancel_reason,
      cancelled_by: item.cancelled_by,
      cancelled_date: item.cancelled_date,
      amount_before_tax: item.amount_before_tax || 0,
      vat_amount: item.vat_amount || 0,
      total_amount_inc_tax: item.total_amount_inc_tax || 0,
      created_by: item.created_by || userName || 'SYSADMIN',
      created_date: item.created_date ? new Date(item.created_date).toISOString() : new Date().toISOString(),
    });
    setVehicleList([...item.vehicles]);
    setIsFormOpen(true);
    setActiveTab('cost');
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('???????????????????????????????????');
    if (result.isConfirmed) deleteItem(id);
  };

  const handleSave = () => {
    if (!formData.receive_ref_no || !formData.branch_id) {
      Alert.warning('????????????', '?????????????????????????????????????????');
      return;
    }
    if (vehicleList.length === 0) {
      Alert.warning('????????????', '?????????????????????????????? 1 ??????');
      setActiveTab('vehicles');
      return;
    }

    const vehicleFormList: CostVehicleFormData[] = vehicleList.map(v => ({
      chassis_no: v.chassis_no, engine_no: v.engine_no, brand: v.brand, model_desc: v.model_desc,
      variant: v.variant, product_type: v.product_type, color: v.color, cc: v.cc,
      quantity: v.quantity, cost_price: v.cost_price, sell_price_vat: v.sell_price_vat,
    }));

    const finalData = {
      ...formData,
      due_date: dueDate as string,
      amount_before_tax: amountBeforeTaxValue,
      vat_amount: vatAmountValue,
      total_amount_inc_tax: totalAmountIncTaxValue,
    };

    if (editingId) updateItem(editingId, finalData, vehicleFormList);
    else addItem(finalData, vehicleFormList);

    resetForm();
    setIsFormOpen(false);
    Alert.success('????????????');
  };

  const filteredItems = items.filter(i => {
    const matchesSearch = i.cost_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.receive_ref_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.tax_invoice_no || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const creditorOptions = Array.from(
    new Map(
      [
        ...UI_CREDITORS.map((c: any) => ({ creditor_code: c.creditor_id, creditor_name: c.creditor_name })),
        ...receiveItems
          .filter((i) => i.supplier_id || i.creditor_name)
          .map((i) => ({ creditor_code: i.supplier_id, creditor_name: i.creditor_name }))
      ].map((i) => [`${i.creditor_code}-${i.creditor_name}`, i])
    ).values()
  );
  const uiEmployees = employees?.length ? employees : UI_STAFF;
  const amountBeforeTaxValue = vehicleList.reduce((sum, v) => sum + (Number(v.cost_price || 0) * Number(v.quantity || 1)), 0);
  const vatAmountValue = (amountBeforeTaxValue * (formData.vat_rate || 0)) / 100;
  const totalAmountIncTaxValue = amountBeforeTaxValue + vatAmountValue;

  const dueDate = (() => {
    // ???????????????????? (delivery_date) ??????????????????? DB
    const startDate = formData.delivery_date || formData.record_date;
    if (!startDate || !formData.credit_days) return startDate || '';
    const d = new Date(startDate);
    d.setDate(d.getDate() + Number(formData.credit_days));
    return d.toISOString().split('T')[0];
  })();

  // Update formData when totals or dueDate changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      amount_before_tax: amountBeforeTaxValue,
      vat_amount: vatAmountValue,
      total_amount_inc_tax: totalAmountIncTaxValue,
      due_date: dueDate as string
    }));
  }, [amountBeforeTaxValue, vatAmountValue, totalAmountIncTaxValue, dueDate]);

  return {
    items, filteredItems, branches, receiveItems, creditorOptions, uiEmployees,
    searchTerm, setSearchTerm, activeTab, setActiveTab, editingId,
    selectedCostId, setSelectedCostId, isFormOpen, setIsFormOpen,
    statusFilter, setStatusFilter,
    modals, setModalOpen,
    formData, setFormData, vehicleList, setVehicleList,
    userName,
    dueDate, amountBeforeTaxValue, vatAmountValue, totalAmountIncTaxValue,
    resetForm, handleEdit, handleDelete, handleSave, handleLookupReceive, requestCancel
  };
};
