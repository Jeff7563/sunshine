import { useState, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useStockCost } from '../hooks/useStockCost';
import { showVehicleConfirmAlert } from '@/utils/vehicleConfirmAlert';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useStockReceive } from '@/features/stock/pd/stock-receive';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useEmployee } from '@/features/parameters/setup-organization/employees/hooks/useEmployee';
import { useVendorCompany } from '@/regionAPI/og/og_vendor_company/hook';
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
  const { items, addItem, updateItem, deleteItem, requestCancel } = useStockCost();
  const { items: branches } = useSetupBranch();
  const { items: receiveItems } = useStockReceive();
  const { items: employees } = useEmployee();
  const { data: vendorCompanies } = useVendorCompany();
  const { account } = useAuth();
  
  const userName = account 

    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';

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

  // Logic: Auto Generate Cost ID if empty
  useEffect(() => {
    if (isFormOpen && !editingId && !formData.cost_code) {
      const now = new Date();
      const prefix = 'CST';
      const year = now.getFullYear();
      
      // Find latest number for this year
      const yearPrefix = `${prefix}-${year}-`;
      const sameYearItems = items.filter(i => i.cost_code.startsWith(yearPrefix));
      
      let nextNum = 1;
      if (sameYearItems.length > 0) {
        const nums = sameYearItems.map(i => {
          const parts = i.cost_code.split('-');
          return parseInt(parts[parts.length - 1], 10);
        }).filter(n => !isNaN(n));
        
        if (nums.length > 0) {
          nextNum = Math.max(...nums) + 1;
        }
      }
      
      const newId = `${yearPrefix}${String(nextNum).padStart(4, '0')}`;
      setFormData(prev => ({ ...prev, cost_code: newId }));
    }
  }, [isFormOpen, editingId, formData.cost_code, items]);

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
    }));

    setVehicleList(
      found.vehicles.map((v) => ({
        id: v.id,
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand: v.brand,
        model: (v as Record<string, any>).model || v.model_desc || '',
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

  const handleSave = async () => {
    if (!formData.receive_ref_no || !formData.branch_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขที่อ้างอิงใบรับและสาขา');
      return;
    }

    const activeVehicles = vehicleList.filter(v => (v as any)._isSelected !== false);
    if (activeVehicles.length === 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกอย่างน้อย 1 คันเพื่อบันทึกต้นทุน');
      setActiveTab('vehicles');
      return;
    }

    const branchName = branches.find((b: any) => b.id === formData.branch_id)?.branch_name || '-';

    const headerFields = [
      { label: 'เลขที่ต้นทุน (CST)', value: formData.cost_code || '-' },
      { label: 'อ้างอิงใบรับสินค้า (REC)', value: formData.receive_ref_no || '-' },
      { label: 'วันที่บันทึก', value: formData.record_date || '-' },
      { label: 'สาขาที่บันทึก', value: branchName },
      { label: 'ผู้จำหน่าย/เจ้าหนี้', value: formData.creditor_name || '-' },
      { label: 'ใบส่งสินค้า / วันที่', value: `${formData.delivery_no || '-'} (${formData.delivery_date || '-'})` },
      { label: 'ใบกำกับภาษี / วันที่', value: `${formData.tax_invoice_no || '-'} (${formData.tax_invoice_date || '-'})` },
      { label: 'ต้นทุนก่อนภาษีรวม', value: `${amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท` },
      { label: 'ภาษีมูลค่าเพิ่มรวม', value: `${vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท` },
      { label: 'ยอดสุทธิรวมทั้งสิ้น', value: `${totalAmountIncTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท` },
    ];

    const confirmVehicleList = activeVehicles.map(v => {
      const vatVal = Math.round(((v.cost_price * formData.vat_rate) / 100) * 100) / 100;
      const totalVal = v.cost_price + vatVal;
      return {
        brand: v.brand,
        model_desc: v.model_desc || v.model || '-',
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        color: v.color,
        engine_size: v.cc,
        cost_total: v.cost_price,
        total_cost: totalVal,
        sale_price_vat: v.sell_price_vat,
        receive_condition: v.product_type || 'รถจักรยานยนต์',
        remark: `CC: ${v.cc || '-'}`
      };
    });

    const confirmResult = await showVehicleConfirmAlert({
      headerFields,
      vehicleList: confirmVehicleList,
      title: 'ตรวจสอบและยืนยันการบันทึกต้นทุน',
      headerTitle: 'บันทึกข้อมูลเอกสารต้นทุนมอเตอร์ไซค์',
    });

    if (!confirmResult.isConfirmed) return;

    const vehicleFormList: CostVehicleFormData[] = activeVehicles.map(v => ({
      chassis_no: v.chassis_no, engine_no: v.engine_no, brand: v.brand, model: v.model,
      variant: v.variant, product_type: v.product_type, color: v.color, cc: v.cc,
      quantity: v.quantity, cost_price: v.cost_price, sell_price_vat: v.sell_price_vat,
    }));

    const finalData = {
      ...formData,
      due_date: dueDate,
      amount_before_tax: amountBeforeTaxValue,
      vat_amount: vatAmountValue,
      total_amount_inc_tax: totalAmountIncTaxValue,
    };

    if (editingId) await updateItem(editingId, finalData, vehicleFormList);
    else await addItem(finalData, vehicleFormList);

    resetForm();
    setIsFormOpen(false);
    Alert.success('บันทึกข้อมูลสำเร็จ');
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
        ...(vendorCompanies || []).map((c: any) => ({ creditor_code: c.vendor_id?.toString() || c.id?.toString(), creditor_name: c.vendor_name })),
        ...receiveItems
          .filter((i) => i.supplier_id || i.creditor_name)
          .map((i) => ({ creditor_code: i.supplier_id, creditor_name: i.creditor_name }))
      ].map((i) => [`${i.creditor_code}-${i.creditor_name}`, i])
    ).values()
  );
  const uiEmployees = employees || [];
  const amountBeforeTaxValue = vehicleList.reduce((sum, v) => {
    if ((v as any)._isSelected === false) return sum;
    return sum + (Number(v.cost_price || 0) * Number(v.quantity || 1));
  }, 0);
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
      due_date: dueDate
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
