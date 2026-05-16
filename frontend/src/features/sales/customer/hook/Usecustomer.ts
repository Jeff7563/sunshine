import { useState } from 'react';
import type { CustomerFormData, CustomerItem } from '../type';

// ─── Mock seed data ────────────────────────────────────────────────────────────

const MOCK_CUSTOMERS: CustomerItem[] = [
  {
    id: 1,
    customer_code: 'CUST-001',
    registered_date: '2024-11-01',
    branch_id: 1,
    branch_name: 'สาขากรุงเทพฯ',
    prefix: 'นาย',
    first_name: 'สมชาย',
    last_name: 'ใจดี',
    nickname: '',
    id_card: '1234567890123',
    birth_date: '1990-05-15',
    age: 34,
    phone: '081-234-5678',
    email: 'somchai@email.com',
    gender: 'ชาย',
    occupation: 'พนักงานบริษัท',
    profile_image: '',
    id_card_type: '',
    // address
    address_no: '123/45',
    moo: '5',
    village: 'หมู่บ้านสุขสันต์',
    soi: 'สุขุมวิท 71',
    road: 'สุขุมวิท',
    sub_district: 'คลองตันเหนือ',
    district: 'วัฒนา',
    province: 'กรุงเทพมหานคร',
    postal_code: '10110',
    // crm
    customer_type: 'บุคคลธรรมดา',
    customer_group: 'ลูกค้าทั่วไป',
    credit_limit: 100000,
    salesperson_code: 'SP-001',
    referral_code: '',
    line_id: '@somchai',
    facebook: 'somchai.jaidee',
    remark: '',
    // other
    debtor_code: '',
    id_card_number: '1234567890123',
    id_card_issued_by: '',
    id_card_issued_date: '',
    id_card_expiry_date: '',
    nationality: '',
    occupation_code: '',
    occupation_name: 'พนักงานบริษัท',
    workplace: '',
    membership_number: '',
    monthly_income: 0,
    special_income: 0,
    status: 'active',
    credit_term: 0,
    fax: '',
    contact_person: '',
    max_points: 0,
    approved_points: 0,
    points_earned: 0,
    created_at: new Date('2024-11-01').toISOString(),
  },

  
];

// ─── Hook ──────────────────────────────────────────────────────────────────────

export const useCustomer = () => {
  const [items, setItems] = useState<CustomerItem[]>(MOCK_CUSTOMERS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addItem = (form: CustomerFormData) => {
    try {
      setLoading(true);
      const newItem: CustomerItem = {
        id: Date.now(),
        ...form,
        status: 'active',
        created_at: new Date().toISOString(),
      };
      setItems((prev) => [newItem, ...prev]);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add customer');
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (id: number, form: CustomerFormData) => {
    try {
      setLoading(true);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, ...form, status: form.status as 'active' | 'inactive', updated_at: new Date().toISOString() }
            : item,
        ),
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'inactive' as const } : item)),
    );
  };

  return { items, loading, error, addItem, updateItem, deleteItem };
};