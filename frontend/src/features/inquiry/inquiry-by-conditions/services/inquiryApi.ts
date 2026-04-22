import type {
  InquirySearchParams,
  InquiryResultItem,
} from '../../types';

export const inquiryApi = {
  search: async (params: InquirySearchParams): Promise<InquiryResultItem[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    let filtered = [...mockSearchResults];

    if (params.brandId) {
      const brand = mockBrands.find(b => b.id === params.brandId || b.brand_id === params.brandId);
      if (brand) {
        filtered = filtered.filter(item => item.brand === brand.brand_name);
      }
    }

    if (params.modelId) {
      const model = mockModels.find(m => m.id === params.modelId || m.model_id === params.modelId);
      if (model) {
        filtered = filtered.filter(item => item.model === model.model_name);
      }
    }

    if (params.styleId) {
      const style = mockStyles.find(s => s.id === params.styleId);
      if (style) {
        filtered = filtered.filter(item => item.style === style.styleName);
      }
    }

    if (params.colorId) {
      const color = mockColors.find(c => c.id === params.colorId || c.coler_id === params.colorId);
      if (color) {
        filtered = filtered.filter(item => item.color === color.coler_name);
      }
    }

    if (params.ccMin !== undefined) {
      filtered = filtered.filter(item => item.cc >= params.ccMin!);
    }

    if (params.branchId) {
      const branch = mockBranches.find(b => b.id === params.branchId);
      if (branch) {
        filtered = filtered.filter(item => item.countLocation === branch.branch_name);
      }
    }

    if (params.warehouseId) {
      const warehouse = mockWarehouses.find(w => w.id === params.warehouseId);
      if (warehouse) {
        filtered = filtered.filter(item => item.warehouse === warehouse.warehouse_name);
      }
    }

    if (params.status) {
      filtered = filtered.filter(item => item.status === params.status);
    }

    if (params.includeTransferring) {
      filtered = filtered.filter(item => item.isTransferring === true);
    }

    if (params.totalCount !== undefined) {
      filtered = filtered.slice(0, params.totalCount);
    }

    return filtered;
  },

  getBrands: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockBrands;
  },

  getModels: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockModels;
  },

  getStyles: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockStyles;
  },

  getColors: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockColors;
  },

  getBranches: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockBranches;
  },

  getWarehouses: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockWarehouses;
  },
};

const mockBrands = [
  { id: 1, brand_id: 1, brand_name: 'Honda' },
  { id: 2, brand_id: 2, brand_name: 'Yamaha' },
  { id: 3, brand_id: 3, brand_name: 'Kawasaki' },
  { id: 4, brand_id: 4, brand_name: 'Suzuki' },
  { id: 5, brand_id: 5, brand_name: 'Ducati' },
];

const mockModels = [
  { id: 1, model_id: 1, model_name: 'CB150R', brand_name: 'Honda' },
  { id: 2, model_id: 2, model_name: 'NMAX', brand_name: 'Yamaha' },
  { id: 3, model_id: 3, model_name: 'Ninja 300', brand_name: 'Kawasaki' },
  { id: 4, model_id: 4, model_name: 'GSX-R150', brand_name: 'Suzuki' },
  { id: 5, model_id: 5, model_name: 'Monster', brand_name: 'Ducati' },
];

const mockStyles = [
  {
    id: 1,
    brand: 'Honda',
    model: 'CB150R',
    styleName: 'Sport Black',
    details: 'แบบสปอร์ตสีดำ เน้นความแข็งแรง',
    note: 'ยอดนิยม',
    limit: 10,
  },
  {
    id: 2,
    brand: 'Yamaha',
    model: 'NMAX',
    styleName: 'Premium',
    details: 'แบบพรีเมียมหรูหรา',
    note: '',
    limit: 5,
  },
  {
    id: 3,
    brand: 'Kawasaki',
    model: 'Ninja 300',
    styleName: 'Racing Green',
    details: 'แบบสปอร์ตสีเขียวแข่ง',
    note: 'สินค้าใหม่',
    limit: 8,
  },
  {
    id: 4,
    brand: 'Suzuki',
    model: 'GSX-R150',
    styleName: 'Blue Edition',
    details: 'แบบสปอร์ตสีฟ้า',
    note: '',
    limit: 12,
  },
  {
    id: 5,
    brand: 'Ducati',
    model: 'Monster',
    styleName: 'Red Devil',
    details: 'แบบเน็กเก็ดสีแดง',
    note: '',
    limit: 6,
  },
];

const mockColors = [
  { id: 1, coler_id: 1, coler_name: 'ดำ' },
  { id: 2, coler_id: 2, coler_name: 'ขาว' },
  { id: 3, coler_id: 3, coler_name: 'แดง' },
  { id: 4, coler_id: 4, coler_name: 'ฟ้า' },
  { id: 5, coler_id: 5, coler_name: 'เขียว' },
  { id: 6, coler_id: 6, coler_name: 'เหลือง' },
  { id: 7, coler_id: 7, coler_name: 'เทา' },
  { id: 8, coler_id: 8, coler_name: 'น้ำตาล' },
  { id: 9, coler_id: 9, coler_name: 'เงิน' },
  { id: 10, coler_id: 10, coler_name: 'ทอง' },
];

const mockBranches = [
  { id: 1, branch_code: 'B001', branch_name: 'สาขาหลัก', address: '123 ถนนพระราม 5 เขตพระรามใต', is_active: true },
  { id: 2, branch_code: 'B002', branch_name: 'สาขาสยาม', address: '456 ถนนสุขุมวิทยาย แกตแลงแบก แขวงลาดพระเข', is_active: true },
  { id: 3, branch_code: 'B003', branch_name: 'สาขาชลบ', address: '789 ถนนพหมฤดุธีบดี แกตวัดชี แขวงบางละมง', is_active: true },
  { id: 4, branch_code: 'B004', branch_name: 'สาขาภาคใต', address: '101 ถนนขอนแกนจำนง แขวงปากเกรียว จ.เชียงใหม่', is_active: true },
];

const mockWarehouses = [
  { id: 1, warehouse_code: 'WH001', warehouse_name: 'คลังหลัก', branch_id: 1, location: 'ชั้น 1 อาคาร', is_active: true },
  { id: 2, warehouse_code: 'WH002', warehouse_name: 'คลังสำรอง', branch_id: 1, location: 'ชั้น 2 อาคาร', is_active: true },
  { id: 3, warehouse_code: 'WH003', warehouse_name: 'คลังปรับภายน', branch_id: 2, location: 'ชั้น 1 อาคาร', is_active: true },
  { id: 4, warehouse_code: 'WH004', warehouse_name: 'คลังชลบ', branch_id: 3, location: 'ชั้น 1 อาคาร', is_active: true },
];

const mockSearchResults: InquiryResultItem[] = [
  {
    model: 'CB150R',
    style: 'Sport Black',
    brand: 'Honda',
    color: 'ดำ',
    cc: 150,
    status: 'N',
    chassisNo: 'MH4JB111XX',
    engineNo: 'JB15E1100XX',
    keyNo: 'K001',
    transferNotifyNo: 'TN-001',
    transferNotifyDate: '2026-04-15',
    countLocation: 'สาขาหลัก',
    receivingLocation: 'สาขาสยาม',
    recipientId: 'EMP001',
    receivingNo: 'RN-001',
    receivingDate: '2026-04-16',
    saleDate: '2026-04-18',
    saleType: 'เงินสด',
    contractNo: 'CTR-2026-0418-001',
    stockDays: 15,
    note: 'สภาพดี ลูกค้าชื่นเสริฐ',
    reservationNo: 'RSV-001',
    warehouse: 'คลังหลัก',
    isTransferring: false,
  },
  {
    model: 'NMAX',
    style: 'Premium',
    brand: 'Yamaha',
    color: 'ขาว',
    cc: 155,
    status: 'O',
    chassisNo: 'MH4JB222XX',
    engineNo: 'JB15E2200XX',
    keyNo: 'K002',
    transferNotifyNo: 'TN-002',
    transferNotifyDate: '2026-04-10',
    countLocation: 'สาขาหลัก',
    receivingLocation: 'สาขาชลบ',
    recipientId: 'EMP002',
    receivingNo: 'RN-002',
    receivingDate: '2026-04-11',
    saleDate: '2026-04-13',
    saleType: 'ผ่อนดอก',
    contractNo: 'CTR-2026-0413-002',
    stockDays: 20,
    note: '',
    reservationNo: '',
    warehouse: 'คลังสำรอง',
    isTransferring: false,
  },
  {
    model: 'Ninja 300',
    style: 'Racing Green',
    brand: 'Kawasaki',
    color: 'เขียว',
    cc: 296,
    status: 'N',
    chassisNo: 'JKBKXXX30',
    engineNo: '296CM050XXX',
    keyNo: 'K003',
    transferNotifyNo: '',
    transferNotifyDate: '',
    countLocation: 'สาขาหลัก',
    receivingLocation: '',
    recipientId: '',
    receivingNo: '',
    receivingDate: '',
    saleDate: '',
    saleType: '',
    contractNo: '',
    stockDays: 5,
    note: 'สินค้าใหม่',
    reservationNo: '',
    warehouse: 'คลังหลัก',
    isTransferring: true,
  },
  {
    model: 'GSX-R150',
    style: 'Blue Edition',
    brand: 'Suzuki',
    color: 'ฟ้า',
    cc: 147,
    status: 'N',
    chassisNo: 'MH4JB333XX',
    engineNo: 'JB15E3300XX',
    keyNo: 'K004',
    transferNotifyNo: '',
    transferNotifyDate: '',
    countLocation: 'สาขาหลัก',
    receivingLocation: '',
    recipientId: '',
    receivingNo: '',
    receivingDate: '',
    saleDate: '2026-04-19',
    saleType: 'เงินสด',
    contractNo: 'CTR-2026-0419-003',
    stockDays: 10,
    note: '',
    reservationNo: 'RSV-004',
    warehouse: 'คลังสำรอง',
    isTransferring: false,
  },
];
