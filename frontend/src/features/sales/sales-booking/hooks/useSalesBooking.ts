import { useState } from 'react';
import type { SalesBookingFormData, SalesBookingItem } from '../../types';

// ─── Mock seed data ────────────────────────────────────────────────────────────

const MOCK_ITEMS: SalesBookingItem[] = [
  {
    id: 1,
    booking_code: 'BK-2024-001',
    booking_date: '2024-11-01',
    branch_id: 1,
    customer_id: 'CUST-001',
    quotation_no: 'QT-2024-001',
    credit_approval_no: '',
    prefix: 'นาย',
    first_name: 'สมชาย',
    last_name: 'ใจดี',
    booker_code: 'BKR-001',
    salesperson_code: 'SP-001',
    tax_rate: 7,
    product_type: 'รถจักรยานยนต์',
    vehicle_model: 'Ninja 300',
    vehicle_brand: 'Honda',
    brand: 'Honda',
    model: 'Wave 125i',
    vehicle_style: 'รถรางวัล',
    variant: 'Standard',
    color: 'แดง',
    warehouse_code: 'WH-01',
    size: '125',
    vehicle_status: 'พร้อมจำหน่าย',
    vehicle_price: 52000,
    vehicle_discount: 2000,
    vehicle_net: 50000,
    accessories: [
      { id: 101, code: 'ACC-001', name: 'หมวกกันน็อก', is_gift: 'Y', quantity: 1, unit_price: 800,  discount: 0,   source: 'internal' },
      { id: 102, code: 'ACC-002', name: 'กล่องท้าย',   is_gift: 'N', quantity: 1, unit_price: 1200, discount: 100, source: 'external' },
    ],
    accessory_total: 1900,
    grand_total: 51900,
    remark: '',
    po_no: '',
    proratePolicyNo: '',
    status: 'pending',
    created_at: new Date('2024-11-01').toISOString(),
  },
  {
    id: 2,
    booking_code: 'BK-2024-002',
    booking_date: '2024-11-05',
    branch_id: 1,
    customer_id: 'CUST-002',
    quotation_no: 'QT-2024-002',
    credit_approval_no: 'CR-2024-001',
    prefix: 'นางสาว',
    first_name: 'วิมล',
    last_name: 'รักดี',
    booker_code: 'BKR-002',
    salesperson_code: 'SP-002',
    warehouse_code: 'WH-02',
    tax_rate: 7,
    product_type: 'สกูตเตอร์',
    vehicle_model: 'NMAX',
    brand: 'Yamaha',
    model: 'NMAX',
    vehicle_brand: 'Yamaha',
    variant: 'Standard',
    vehicle_style: 'รถยึด',
    color: 'ขาว',
    size: '155',
    vehicle_status: 'จองแล้ว',
    vehicle_price: 75000,
    vehicle_discount: 0,
    vehicle_net: 75000,
    accessories: [],
    accessory_total: 0,
    grand_total: 75000,
    remark: 'ลูกค้าต้องการรับรถสิ้นเดือน',
    po_no: '',
    proratePolicyNo: '',
    status: 'completed',
    created_at: new Date('2024-11-05').toISOString(),
  },
];

// ─── Helper ────────────────────────────────────────────────────────────────────

const calcTotals = (form: SalesBookingFormData) => {
  const vehicle_net = form.vehicle_price - form.vehicle_discount;
  const accessory_total = form.accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount),
    0,
  );
  return {
    vehicle_net,
    accessory_total,
    grand_total: vehicle_net + accessory_total,
  };
};

// ─── Hook ──────────────────────────────────────────────────────────────────────

export const useSalesBooking = () => {
  const [items, setItems] = useState<SalesBookingItem[]>(MOCK_ITEMS);

  const addItem = (form: SalesBookingFormData) => {
    const totals = calcTotals(form);
    const newItem: SalesBookingItem = {
      ...form,
      ...totals,
      id: Date.now(),
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
  };

  const updateItem = (id: number, form: SalesBookingFormData) => {
    const totals = calcTotals(form);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...form, ...totals, updated_at: new Date().toISOString() }
          : item,
      ),
    );
  };

  const deleteItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'cancelled' as const } : item,
      ),
    );
  };

  const completeItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'completed' as const } : item,
      ),
    );
  };

  return { items, addItem, updateItem, deleteItem, completeItem };
};