import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useStockCost } from '../hooks/useStockCost';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useAuth } from '../../../auth/hooks/useAuth';
import type { StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';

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
  const { items: branches } = useStockBranch();
  const { items: receiveItems } = useStockReceive();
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
  });

  const setModalOpen = (key: keyof typeof modals, isOpen: boolean) => {
    setModals(p => ({ ...p, [key]: isOpen }));
  };

  // === Form State ===
  const [formData, setFormData] = useState<StockCostFormData>(() => ({ ...emptyCostForm, created_by: userName } as any));
  const [vehicleList, setVehicleList] = useState<CostVehicleItem[]>([]);

  // === Handlers ===
  const resetForm = () => {
    // 🔢 Sequential CST Number Logic (CST-0001, CST-0002, ...)
    let nextNum = 1;
    if (items.length > 0) {
      const costNumbers = items
        .map(i => i.cost_code)
        .filter(no => no && no.includes('-'))
        .map(no => {
          const parts = no.split('-');
          return parseInt(parts[parts.length - 1], 10);
        })
        .filter(num => !isNaN(num));
      
      if (costNumbers.length > 0) {
        nextNum = Math.max(...costNumbers) + 1;
      }
    }
    const costCode = `CST-${nextNum.toString().padStart(4, '0')}`;

    setFormData({ ...emptyCostForm, cost_code: costCode, created_by: userName } as any);
    setVehicleList([]);
    setEditingId(null);
    setActiveTab('cost');
  };

  const handleLookupReceive = (code?: string) => {
    const searchCode = code || formData.receive_ref_no.trim();
    if (!searchCode) return;
    
    const found = receiveItems.find((r) => r.receive_code === searchCode);
    if (!found) {
      void Swal.fire({ icon: 'error', title: 'ไม่พบข้อมูล', text: `ไม่พบใบรับรถเลขที่ ${searchCode}`, confirmButtonColor: '#ff6200' });
      return;
    }

    setFormData((p) => ({
      ...p,
      receive_ref_no: found.receive_code,
      branch_id: found.branch_id,
      supplier_id: found.creditor_code,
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
        model: v.model,
        variant: (v as any).variant ?? '',
        product_type: (v as any).product_type ?? '',
        color: v.color,
        cc: v.cc,
        quantity: 1,
        cost_price: (v as any).cost_price || 0,
        sell_price_vat: v.sell_price_vat,
      }))
    );
    
    setActiveTab('vehicles');
  };

  const handleEdit = (item: any) => {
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
      amount_before_tax: item.amount_before_tax || 0,
      ...item,
      created_by: item.created_by || userName || 'SYSADMIN',
      created_date: item.created_date ? new Date(item.created_date).toISOString() : new Date().toISOString(),
      updated_by: item.updated_by || userName || 'SYSADMIN',
      updated_date: item.updated_date ? new Date(item.updated_date).toISOString() : new Date().toISOString(),
    } as any);
    setVehicleList([...item.vehicles]);
    setIsFormOpen(true);
    setActiveTab('cost');
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณต้องการลบเอกสารต้นทุนนี้หรือไม่?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff6200',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ใช่, ลบเลย',
      cancelButtonText: 'ยกเลิก',
    });
    if (result.isConfirmed) deleteItem(id);
  };

  const handleSave = () => {
    if (!formData.cost_code || !formData.receive_ref_no || !formData.branch_id) {
      void Swal.fire({ icon: 'warning', title: 'ข้อมูลไม่ครบ', text: 'กรุณากรอกข้อมูลหลักให้ครบถ้วน', confirmButtonColor: '#ff6200' });
      return;
    }
    if (vehicleList.length === 0) {
      void Swal.fire({ icon: 'warning', title: 'ระบุรายการรถ', text: 'กรุณาระบุราคาต้นทุนรถอย่างน้อย 1 รายการ', confirmButtonColor: '#ff6200' });
      setActiveTab('vehicles');
      return;
    }

    const vehicleFormList: CostVehicleFormData[] = vehicleList.map(v => ({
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

    if (editingId) updateItem(editingId, finalData as any, vehicleFormList);
    else addItem(finalData as any, vehicleFormList);

    resetForm();
    setIsFormOpen(false);
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', timer: 1500, showConfirmButton: false });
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
      receiveItems
        .filter((i) => i.creditor_code || i.creditor_name)
        .map((i) => [
          `${i.creditor_code}-${i.creditor_name}`,
          { creditor_code: i.creditor_code, creditor_name: i.creditor_name },
        ])
    ).values()
  );

  const mockEmployees = [
    { emp_code: 'EMP001', name: 'สมชาย สายตรวจ', position: 'ฝ่ายจัดซื้อ' },
    { emp_code: 'EMP002', name: 'วิชัย ใจดี', position: 'ผู้จัดการคลัง' },
    { emp_code: 'EMP003', name: 'กนกวรรณ ขยันเรียน', position: 'เจ้าหน้าที่บัญชี' },
  ];

  const amountBeforeTaxValue = vehicleList.reduce((sum, v) => sum + (Number(v.cost_price || 0) * Number(v.quantity || 1)), 0);
  const vatAmountValue = (amountBeforeTaxValue * (formData.vat_rate || 0)) / 100;
  const totalAmountIncTaxValue = amountBeforeTaxValue + vatAmountValue;

  const dueDate = (() => {
    if (!formData.record_date || !formData.credit_days) return formData.record_date || '';
    const d = new Date(formData.record_date);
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
    items, filteredItems, branches, receiveItems, creditorOptions, mockEmployees,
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
