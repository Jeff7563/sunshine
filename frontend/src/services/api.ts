/**
 * Axios กลาง — ทุก feature เรียก backend ผ่านไฟล์นี้
 *
 * - `VITE_BACKEND_URL` ใน `frontend/.env` (เช่น http://localhost:8088)
 * - แนบ JWT อัตโนมัติจาก localStorage key `token`
 * - Auth ใช้ path `/api/auth/*` → ดู `features/auth/services/authApi.ts`
 * - OG ตั้งค่าบริษัท: `/api/og-setup-company` → `features/parameters/setup-company/.../companySetupApi.ts`
 */
import axios from 'axios';
import { getStoredToken } from '../utils';

// ฟังก์ชันดึง URL ของ Backend จาก Environment Variables
const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;
  if (!envURL) {
    throw new Error('Missing VITE_BACKEND_URL in frontend .env');
  }
  return String(envURL).replace(/\/$/, '');
};

// ตรวจสอบสถานะการเลี่ยงผ่านการเชื่อมต่อ backend (Mock Mode)
const isBypassActive = (): boolean => {
  const envBypass = (import.meta as any).env.VITE_BYPASS_BACKEND;
  return envBypass === 'true' || envBypass === true;
};

// ข้อมูลเมนูแบบ Mock สำหรับการทำงานแบบ local/offline
const getMockMenus = () => {
  return [
    { menu_code: 'DASHBOARD', menu_name: 'แดชบอร์ด', route_path: '/dashboard', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    
    // สต็อก
    { menu_code: 'STOCK', menu_name: 'สต็อก', route_path: '/stock', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'STOCK_RECEIVE', menu_name: 'รับเข้าสต็อก', route_path: '/stock/receive', parent_menu_code: 'STOCK', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'STOCK_TRANSFER', menu_name: 'โอนย้ายสต็อก', route_path: '/stock/transfer', parent_menu_code: 'STOCK', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'STOCK_COST', menu_name: 'ต้นทุน', route_path: '/stock/cost', parent_menu_code: 'STOCK', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'STOCK_REPAIR', menu_name: 'ซ่อม', route_path: '/stock/repair', parent_menu_code: 'STOCK', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'STOCK_REPORT', menu_name: 'รายงาน', route_path: '/stock/report', parent_menu_code: 'STOCK', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    
    // พรีเมียม
    { menu_code: 'PREMIUMS', menu_name: 'พรีเมียม', route_path: '/premiums', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'PREM_DASH', menu_name: 'แดชบอร์ด', route_path: '/premiums', parent_menu_code: 'PREMIUMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'PREM_RECEIVE', menu_name: 'รับเข้า', route_path: '/premiums/receive', parent_menu_code: 'PREMIUMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'PREM_TRANSFER', menu_name: 'โอนย้ายคลัง', route_path: '/premiums/transfer', parent_menu_code: 'PREMIUMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'PREM_RETURN', menu_name: 'คืน-เปลี่ยน', route_path: '/premiums/return-exchange', parent_menu_code: 'PREMIUMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'PREM_ADJUST', menu_name: 'ปรับปรุง', route_path: '/premiums/adjustment', parent_menu_code: 'PREMIUMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'PREM_WITHDRAW', menu_name: 'เบิกจ่าย', route_path: '/premiums/withdrawal', parent_menu_code: 'PREMIUMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'PREM_DEPREC', menu_name: 'ลดสภาพ', route_path: '/premiums/depreciation', parent_menu_code: 'PREMIUMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    
    // การขาย
    { menu_code: 'SALES', menu_name: 'การขาย', route_path: '/sales', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'SALES_BOOK', menu_name: 'จองรถ', route_path: '/sales/booking', parent_menu_code: 'SALES', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'SALES_ORDER', menu_name: 'สั่งขาย', route_path: '/sales/order', parent_menu_code: 'SALES', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    
    // พารามิเตอร์
    { menu_code: 'PARAMS', menu_name: 'พารามิเตอร์', route_path: '/parameters', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    
    // สอบถาม
    { menu_code: 'INQUIRY', menu_name: 'สอบถาม', route_path: '/inquiry', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    
    // Setup Product
    { menu_code: 'PROD_TYPE', menu_name: 'ประเภทสินค้า', route_path: '/parameters/setup-product/product-type', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'BRAND', menu_name: 'ยี่ห้อสินค้า', route_path: '/parameters/setup-product/brand', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'MODEL', menu_name: 'รุ่นสินค้าหลัก', route_path: '/parameters/setup-product/model', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'SUB_MODEL', menu_name: 'รุ่นสินค้าย่อย', route_path: '/parameters/setup-product/sub-model', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'STYLE', menu_name: 'แบบสินค้า', route_path: '/parameters/setup-product/style', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'COLOR', menu_name: 'สี', route_path: '/parameters/setup-product/color', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'SIZE', menu_name: 'ขนาด', route_path: '/parameters/setup-product/size', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'PRICE', menu_name: 'ราคามาตรฐาน', route_path: '/parameters/setup-product/price', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'CONDITIONS', menu_name: 'สภาพสินค้า', route_path: '/parameters/setup-product/conditions', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'GRADES', menu_name: 'เกรดสินค้า', route_path: '/parameters/setup-product/grades', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'STATUS', menu_name: 'สถานะสินค้า', route_path: '/parameters/setup-product/status', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    
    // Setup Company
    { menu_code: 'SETUP_COMPANY_PROFILE', menu_name: 'ข้อมูลบริษัท', route_path: '/parameters/setup-company/setup-company-profile', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'INSURANCE_COMPANIES', menu_name: 'บริษัทประกันภัย', route_path: '/parameters/setup-company/insurance-companies', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'FINANCE_COMPANIES', menu_name: 'บริษัทไฟแนนซ์', route_path: '/parameters/setup-company/finance-companies', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'CREDITOR_PROFILES', menu_name: 'ประวัติเจ้าหนี้', route_path: '/parameters/setup-company/creditor-profiles', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'NAME_PREFIXES', menu_name: 'คำนำหน้าชื่อ', route_path: '/parameters/setup-company/name-prefixes', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'CUSTOMER_GROUPS', menu_name: 'กลุ่มลูกค้า', route_path: '/parameters/setup-company/customer-groups', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    { menu_code: 'CUSTOMER_GRADES', menu_name: 'เกรดลูกค้า', route_path: '/parameters/setup-company/customer-grades', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE', 'CANCEL', 'EXPORT', 'PRINT'] },
    
    // Setup Finance
    { menu_code: 'PAYMENT_TYPE', menu_name: 'ประเภทการชำระเงิน', route_path: '/parameters/setup-finance/payment-type', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'PAYMENT_ITEMS', menu_name: 'รายการการชำระเงิน', route_path: '/parameters/setup-finance/payment-items', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'BANK', menu_name: 'ธนาคาร', route_path: '/parameters/setup-finance/bank', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'PASSBOOK', menu_name: 'สมุดบัญชีนำฝาก', route_path: '/parameters/setup-finance/passbook', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'RETURNED_CHECK_REASONS', menu_name: 'รหัสการคืนเช็ค', route_path: '/parameters/setup-finance/returned-check-reasons', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'CASHIER', menu_name: 'เครื่องเก็บเงิน แคชเชียร์', route_path: '/parameters/setup-finance/cashier', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    
    // Setup Organization
    { menu_code: 'BRANCH', menu_name: 'สาขา', route_path: '/parameters/setup-organization/branch', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'WAREHOUSE', menu_name: 'คลังสินค้า', route_path: '/parameters/setup-organization/warehouse', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'DEPARTMENTS', menu_name: 'แผนก', route_path: '/parameters/setup-organization/departments', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'EMPLOYEES', menu_name: 'พนักงาน', route_path: '/parameters/setup-organization/employees', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'COMPANY_LICENSE', menu_name: 'บริษัทลิขสิทธิ์', route_path: '/parameters/setup-organization/company-license', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    
    // Setup System
    { menu_code: 'PROVINCES', menu_name: 'จังหวัด', route_path: '/parameters/setup-system/provinces', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'DISTRICTS', menu_name: 'อำเภอ', route_path: '/parameters/setup-system/districts', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'SUB_DISTRICTS', menu_name: 'ตำบล', route_path: '/parameters/setup-system/sub-districts', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    
    // Setup Scoring
    { menu_code: 'CAREERS', menu_name: 'อาชีพ', route_path: '/parameters/setup-scoring/careers', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'INCOME_RANGES', menu_name: 'แฟ้มช่วงรายได้และคะแนน', route_path: '/parameters/setup-scoring/income-ranges', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'AGE_RANGES', menu_name: 'แฟ้มช่วงอายุและคะแนน', route_path: '/parameters/setup-scoring/age-ranges', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'MARITAL_STATUSES', menu_name: 'สถานภาพสมรสและคะแนน', route_path: '/parameters/setup-scoring/marital-statuses', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'COLLATERALS', menu_name: 'หลักทรัพย์และคะแนน', route_path: '/parameters/setup-scoring/collaterals', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'ACTIVITIES', menu_name: 'กิจกรรมและคะแนน', route_path: '/parameters/setup-scoring/activities', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'RESIDENTIAL_TYPES', menu_name: 'ลักษณะที่อยู่อาศัย', route_path: '/parameters/setup-scoring/residential-types', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    
    // Setup Sell
    { menu_code: 'CUST_PROFILE', menu_name: 'ข้อมูลลูกค้า', route_path: '/parameters/setup-sell/customer-profile', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'NAT', menu_name: 'สัญชาติ', route_path: '/parameters/setup-sell/nationality', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'CAMPAIGNS', menu_name: 'แคมเปญ', route_path: '/parameters/setup-sell/campaigns', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'CONTRACT_STATUSES', menu_name: 'สถานะสัญญา', route_path: '/parameters/setup-sell/contract-statuses', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'COLLECTION_ZONES', menu_name: 'โซนตามหนี้', route_path: '/parameters/setup-sell/collection-zones', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'OTHER_WORK', menu_name: 'งานนอก + ของแถมอื่น ๆ', route_path: '/parameters/setup-sell/setup-other-work', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'EXPENSE_ENTRIES', menu_name: 'ค่าใช้จ่าย', route_path: '/parameters/setup-sell/setup-expense-entries', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    { menu_code: 'DOC_ATTACHMENTS', menu_name: 'เอกสารแนบ', route_path: '/parameters/setup-sell/setup-document-attachments', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
    
    // Setup Number
    { menu_code: 'NUM_SETUP', menu_name: 'Setup เลขที่เอกสาร', route_path: '/parameters/setup-number', parent_menu_code: 'PARAMS', permissions: ['VIEW', 'CREATE', 'UPDATE'] },
  ];
};

// สร้าง Instance ของ Axios
const api = axios.create({
  baseURL: getBackendURL(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: แนบ JWT Token หรือดักการ Bypass
api.interceptors.request.use(
  (config) => {
    if (isBypassActive()) {
      // ยกเลิก/เลี่ยงผ่านโดยยิงไปที่ error block เพื่อให้ response interceptor คืนค่า mock
      const err = new Error('Bypass Backend') as any;
      err.isBypass = true;
      err.config = config;
      return Promise.reject(err);
    }
    
    const token = getStoredToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: จัดการ Error และให้บริการ Mocking
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.message.includes('Network Error');
    const isBypass = error.isBypass || isBypassActive();

    if (isNetworkError || isBypass) {
      const config = error.config || {};
      const url = config.url || '';
      const method = config.method?.toLowerCase() || 'get';
      console.warn(`[Backend Bypass/Offline] Mocking URL: ${url} (method: ${method})`);

      let mockData: any = { status: 'success', data: [] };

      if (url.includes('/api/auth/profile')) {
        mockData = {
          status: 'success',
          data: {
            acc_id: 999,
            acc_user: 'admin_dev',
            acc_fname: 'นักพัฒนา (Dev)',
            acc_lname: 'Sunshine',
            acc_status: 'Admin',
            acc_duty: 'admin',
            role: 'admin',
            display_name: 'Dev Admin'
          }
        };
      } else if (url.includes('/accessible-menus')) {
        mockData = {
          status: 'success',
          data: {
            ukh_id: 1,
            role_codes: ['ADMIN'],
            menus: getMockMenus()
          }
        };
      } else if (url.includes('/api/auth/login')) {
        mockData = {
          status: 'success',
          data: {
            token: 'dev-mock-token',
            account: {
              acc_id: 999,
              acc_user: 'admin_dev',
              acc_fname: 'นักพัฒนา (Dev)',
              acc_lname: 'Sunshine',
              acc_status: 'Admin',
              acc_duty: 'admin',
              role: 'admin',
              display_name: 'Dev Admin'
            }
          }
        };
      } else if (url.includes('/stock/warehouses')) {
        mockData = {
          status: 'success',
          data: [
            { warehouse_id: 1, warehouse_name: 'คลังสินค้าหลัก', is_active: true }
          ]
        };
      } else if (url.includes('/stock/branches')) {
        mockData = {
          status: 'success',
          data: [
            { branch_id: 1, branch_name: 'สำนักงานใหญ่', is_active: true }
          ]
        };
      }

      return Promise.resolve({
        data: mockData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: config,
      } as any);
    }

    // TODO: เปิด redirect กลับมาเมื่อ backend พร้อม
    // ถ้าพบ 401 ให้ส่งกลับไปหน้า Login
    // if (error.response && error.response.status === 401) {
    //   clearStoredAuth();
    //   // ไม่ redirect ทันทีถ้าอยู่ในหน้า Login อยู่แล้ว เพื่อป้องกัน loop
    //   if (!window.location.pathname.includes('/login')) {
    //     window.location.href = '/login';
    //   }
    // }
    
    // ดึง Error Message จาก Backend ถ้ามี และคงสถานะ HTTP ไว้ให้ปลายทางตัดสินใจได้
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    const normalizedError = new Error(message) as Error & {
      status?: number;
      response?: unknown;
    };
    normalizedError.status = error.response?.status;
    normalizedError.response = error.response;

    return Promise.reject(normalizedError);
  }
);

export default api;
