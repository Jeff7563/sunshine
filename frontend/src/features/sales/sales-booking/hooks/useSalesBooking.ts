import { useState } from 'react';
import type { SalesBookingFormData, SalesBookingItem } from '../types';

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
    brand: 'Honda',
    model: 'Wave 125i',
    variant: 'Standard',
    color: 'แดง',
    size: '125',
    vehicle_status: 'พร้อมจำหน่าย',
    vehicle_price: 52000,
    vehicle_discount: 2000,
    vehicle_net: 50000,
    accessories: [
      { id: 101, code: 'ACC-001', name: 'หมวกกันน็อก', is_gift: 'Y', quantity: 1, unit_price: 800, discount: 0, source: 'internal' },
      { id: 102, code: 'ACC-002', name: 'กล่องท้าย', is_gift: 'N', quantity: 1, unit_price: 1200, discount: 100, source: 'external' },
    ],
    accessory_total: 1900,
    grand_total: 51900,
    remark: '',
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
    tax_rate: 7,
    product_type: 'สกูตเตอร์',
    brand: 'Yamaha',
    model: 'NMAX',
    variant: 'Standard',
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
    status: 'completed',
    created_at: new Date('2024-11-05').toISOString(),
  },
];

// ─── Hook ──────────────────────────────────────────────────────────────────────

export const useSalesBooking = () => {
  const [items, setItems] = useState<SalesBookingItem[]>(MOCK_ITEMS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calcTotals = (form: SalesBookingFormData) => {
    const vehicle_net = form.vehicle_price - form.vehicle_discount;
    const accessory_total = form.accessories.reduce(
      (sum, a) => sum + (a.unit_price * a.quantity - a.discount),
      0,
    );
    const grand_total = vehicle_net + accessory_total;
    return { vehicle_net, accessory_total, grand_total };
  };

  const addItem = (form: SalesBookingFormData) => {
    try {
      setLoading(true);
      const { vehicle_net, accessory_total, grand_total } = calcTotals(form);
      const newItem: SalesBookingItem = {
        id: Date.now(),
        ...form,
        vehicle_net,
        accessory_total,
        grand_total,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      setItems((prev) => [newItem, ...prev]);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add booking');
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (id: number, form: SalesBookingFormData) => {
    try {
      setLoading(true);
      const { vehicle_net, accessory_total, grand_total } = calcTotals(form);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, ...form, vehicle_net, accessory_total, grand_total, updated_at: new Date().toISOString() }
            : item,
        ),
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update booking');
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'cancelled' as const } : item)),
    );
  };

  const completeItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'completed' as const } : item)),
    );
  };

  return { items, loading, error, addItem, updateItem, deleteItem, completeItem };
};