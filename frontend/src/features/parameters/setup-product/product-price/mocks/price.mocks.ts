import type { PriceItem, PriceFormData } from '../types';

export const PRICE_MOCK_DATA: PriceItem[] = [
  { id: 1, productStatus: 'new', brand: 'Honda',    model: 'CB150R',    style: 'Sport',   details: 'รุ่นปี 2024', color: 'Red',   size: '150', costPrice: 45000,  retailPrice: 65000,  note: 'ยอดนิยม', isActive: true  },
  { id: 2, productStatus: 'new', brand: 'Yamaha',   model: 'NMAX',      style: 'Scooter', details: 'รุ่นปี 2024', color: 'Black', size: '155', costPrice: 50000,  retailPrice: 75000,  note: '',        isActive: true  },
  { id: 3, productStatus: 'new', brand: 'Kawasaki', model: 'Ninja 300', style: 'Sport',   details: 'รุ่นปี 2024', color: 'Green', size: '300', costPrice: 120000, retailPrice: 150000, note: '',        isActive: true  },
  { id: 4, productStatus: 'old', brand: 'Suzuki',   model: 'GSX-R150',  style: 'Sport',   details: 'รุ่นปี 2023', color: 'Blue',  size: '150', costPrice: 40000,  retailPrice: 55000,  note: 'รุ่นเก่า', isActive: false },
  { id: 5, productStatus: 'new', brand: 'Honda',    model: 'PCX',       style: 'Scooter', details: 'รุ่นปี 2024', color: 'White', size: '160', costPrice: 55000,  retailPrice: 80000,  note: '',        isActive: true  },
];

export const PRICE_INITIAL_FORM: PriceFormData = {
  productStatus: 'new',
  brand: '',
  model: '',
  style: '',
  details: '',
  color: '',
  size: '',
  costPrice: 0,
  retailPrice: 0,
  note: '',
  isActive: true,
};
