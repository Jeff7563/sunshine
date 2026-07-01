import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import http from '@/regionAPI/shared/axios';
import { enableDevBypass } from '@/features/auth/authBypass';
import type { Account, UserModule } from '@/regionAPI/auth/types';
import { isInterceptableRequest, resolveMockResponse } from '@/local/resolveMockResponse';

/**
 * ⚠️  BYPASS MOCK DATA - DEV ONLY
 *
 * import ไฟล์นี้ใน main.tsx เพื่อพัฒนา UI โดยไม่ต้องพึ่ง backend
 *
 * สิ่งที่ bypass ทำ:
 * 1. เปิด auth bypass (login + สิทธิ์ทุกโมดูล)
 * 2. intercept axios + fetch → คืน mock จาก local แทนการเรียก backend
 * 3. กำหนด mock ราย endpoint ได้ที่ src/local/overrides.ts
 *
 * วิธีปิด (ตอนใช้ backend จริง):
 * 1. comment import './bypass' ใน main.tsx
 */

if (!import.meta.env.DEV) {
  console.warn('[bypass] ข้ามการเปิด bypass — ใช้ได้เฉพาะ DEV mode');
} else {
  const MOCK_DEV_ACCOUNT: Account = {
    acc_id: 999,
    ukh_id: 999,
    dep_id: 1,
    acc_user: 'developer',
    acc_fname: 'Sunshine',
    acc_lname: 'Developer',
    nickname: 'Dev',
    department: 'IT Department',
    department_key: 'IT',
    role_codes: ['ADMIN', 'SUPER_ADMIN'],
  };

  const defaultPermissions = {
    view: true,
    create: true,
    update: true,
    cancel: true,
    export: true,
    print: true,
  };

  const createModule = (
    id: number,
    name: string,
    path: string,
    children: { name: string; path: string }[] = [],
  ): UserModule => ({
    id,
    name,
    code: `MOD_${id}`,
    path,
    icon: 'TbLayoutGrid',
    order_num: id,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultPermissions,
    children: children.map((c, idx) => ({
      id: id * 100 + idx,
      name: c.name,
      code: `SUB_${id}_${idx}`,
      path: c.path,
      icon: 'TbLayoutGrid',
      order_num: idx,
      parent_id: id,
      module_level: 2,
      show_in_navbar: true,
      is_active: true,
      permissions: defaultPermissions,
    })),
  });

  const MOCK_DEV_MODULES: UserModule[] = [
    createModule(1, 'Dashboard', '/dashboard'),
    createModule(2, 'รถจักรยานยนต์', '/motorcycles'),
    createModule(3, 'ตั้งค่าระบบ', '/parameters', [
      { name: 'ประเภทสินค้า', path: '/parameters/setup-product/product-type' },
      { name: 'ยี่ห้อสินค้า', path: '/parameters/setup-product/brand' },
      { name: 'รุ่นสินค้า', path: '/parameters/setup-product/model' },
      { name: 'รุ่นย่อยสินค้า', path: '/parameters/setup-product/sub-model' },
      { name: 'สไตล์สินค้า', path: '/parameters/setup-product/style' },
      { name: 'สีสินค้า', path: '/parameters/setup-product/color' },
      { name: 'ขนาดสินค้า', path: '/parameters/setup-product/size' },
      { name: 'ราคาสินค้า', path: '/parameters/setup-product/price' },
      { name: 'สภาพสินค้า', path: '/parameters/setup-product/conditions' },
      { name: 'เกรดสินค้า', path: '/parameters/setup-product/grades' },
      { name: 'สถานะสินค้า', path: '/parameters/setup-product/status' },
      { name: 'บริษัทประกัน', path: '/parameters/setup-company/insurance-companies' },
      { name: 'ประเภทประกันภัย', path: '/parameters/setup-company/insurance-types' },
      { name: 'บริษัทไฟแนนซ์', path: '/parameters/setup-company/finance-companies' },
      { name: 'เจ้าหนี้', path: '/parameters/setup-company/creditor-profiles' },
      { name: 'คำนำหน้าชื่อ', path: '/parameters/setup-company/name-prefixes' },
      { name: 'กลุ่มลูกค้า', path: '/parameters/setup-company/customer-groups' },
      { name: 'เกรดลูกค้า', path: '/parameters/setup-company/customer-grades' },
      { name: 'ข้อมูลบริษัท', path: '/parameters/setup-company/setup-company-profile' },
      { name: 'สาขา', path: '/parameters/setup-organization/branch' },
      { name: 'คลังสินค้า', path: '/parameters/setup-organization/warehouse' },
      { name: 'แผนก', path: '/parameters/setup-organization/departments' },
      { name: 'พนักงาน', path: '/parameters/setup-organization/employees' },
      { name: 'ตั้งค่าเลขรัน', path: '/parameters/setup-document' },
      { name: 'โปรไฟล์ลูกค้า', path: '/parameters/setup-sell/customer-profile' },
      { name: 'สัญชาติ', path: '/parameters/setup-sell/nationality' },
      { name: 'อาชีพ', path: '/parameters/setup-sell/careers' },
      { name: 'ประเภทที่อยู่อาศัย', path: '/parameters/setup-sell/residential-types' },
      { name: 'คู่ค้า/ผู้จำหน่าย', path: '/parameters/setup-company/vendor-companies' },
      { name: 'บัตรประจำตัว', path: '/parameters/setup-sell/identification-cards' },
      { name: 'ช่วงรายได้', path: '/parameters/setup-scoring/income-ranges' },
      { name: 'ช่วงอายุ', path: '/parameters/setup-scoring/age-ranges' },
      { name: 'สถานภาพสมรส', path: '/parameters/setup-scoring/marital-statuses' },
      { name: 'หลักทรัพย์ค้ำประกัน', path: '/parameters/setup-scoring/collaterals' },
      { name: 'กิจกรรม', path: '/parameters/setup-scoring/activities' },
      { name: 'แคมเปญ', path: '/parameters/setup-sell/campaigns' },
      { name: 'สถานะสัญญา', path: '/parameters/setup-sell/contract-statuses' },
      { name: 'เขตเก็บเงิน', path: '/parameters/setup-sell/collection-zones' },
      { name: 'งานอื่นๆ', path: '/parameters/setup-sell/setup-other-work' },
      { name: 'รายการค่าใช้จ่าย', path: '/parameters/setup-sell/setup-expense-entries' },
      { name: 'เอกสารแนบ', path: '/parameters/setup-sell/setup-document-attachments' },
      { name: 'ประเภทเงินฝาก', path: '/parameters/setup-sell/deposit-types' },
      { name: 'เหตุผลการปฏิเสธ', path: '/parameters/setup-rejection-reasons' },
      { name: 'ประเภทการชำระเงิน', path: '/parameters/setup-finance/payment-type' },
      { name: 'รายการชำระเงิน', path: '/parameters/setup-finance/payment-items' },
      { name: 'ธนาคาร', path: '/parameters/setup-finance/bank' },
      { name: 'สมุดบัญชี', path: '/parameters/setup-finance/passbook' },
      { name: 'เหตุผลเช็คคืน', path: '/parameters/setup-finance/returned-check-reasons' },
      { name: 'ลงทะเบียนแคชเชียร์', path: '/parameters/setup-finance/cashier/register' },
      { name: 'ใบอนุญาตบริษัท', path: '/parameters/setup-organization/company-license' },
      { name: 'จังหวัด', path: '/parameters/setup-system/provinces' },
      { name: 'อำเภอ', path: '/parameters/setup-system/districts' },
      { name: 'ตำบล', path: '/parameters/setup-system/sub-districts' },
    ]),
    createModule(4, 'จัดการสต๊อก', '/stock', [
      { name: 'รับสินค้า', path: '/stock/receive' },
      { name: 'ต้นทุนสินค้า', path: '/stock/cost' },
      { name: 'ส่งซ่อม/ปรับปรุง', path: '/stock/repair' },
      { name: 'โอนย้ายสินค้า', path: '/stock/transfer' },
      { name: 'แก้ไขข้อมูลตัวรถ', path: '/stock/vehicle-edit/detail' },
      { name: 'ดึงข้อมูลรถกลับ', path: '/stock/recall' },
      { name: 'รายงานสต๊อก', path: '/stock/report' },
      { name: 'ส่วนเสริมสต๊อก', path: '/stock/extras' },
      { name: 'สอบถามข้อมูล', path: '/stock/inquiry' },
    ]),
    createModule(5, 'จัดการงานขาย', '/sales', [
      { name: 'ใบจอง', path: '/sales/booking' },
      { name: 'ใบสั่งซื้อ', path: '/sales/order' },
      { name: 'การเงินงานขาย', path: '/sales/finance' },
      { name: 'ขออนุมัติสินเชื่อ', path: '/sales/installment/credit-request' },
      { name: 'อนุมัติสินเชื่อ', path: '/sales/installment/credit-approval' },
      { name: 'ทำสัญญาเช่าซื้อ', path: '/sales/installment/contract' },
      { name: 'ผู้แทนขาย/นายหน้า', path: '/sales/agents' },
      { name: 'ข้อมูลลูกค้า', path: '/sales/customers/new' },
      { name: 'คำนวณอัตราดอกเบี้ย', path: '/sales/mrr' },
      { name: 'คำนวณราคารถ', path: '/sales/calculate' },
      { name: 'ประวัติลูกค้า', path: '/sales/sales-inquiry/customer-history' },
      { name: 'ประวัติผู้ค้ำประกัน', path: '/sales/sales-inquiry/guarantor-history' },
      { name: 'สอบถามกลุ่มลูกค้า', path: '/sales/sales-inquiry/customer-group' },
      { name: 'สอบถามสัญญาที่ถูกยกเลิก', path: '/sales/sales-inquiry/canceled-contract' },
      { name: 'ข้อมูลที่ย้ายออกจากระบบแล้ว', path: '/sales/sales-inquiry/moved-system-data' },
      { name: 'ประวัติงานขาย', path: '/sales/history' },
      { name: 'รายงานงานขาย', path: '/sales/report' },
    ]),
    createModule(6, 'จัดการการเงิน', '/finance', [
      { name: 'ชำระเงิน', path: '/finance/payment' },
    ]),
    createModule(7, 'สอบถามข้อมูลรถ', '/inquiry', [
      { name: 'สอบถามตามสภาพ', path: '/inquiry' },
      { name: 'สอบถามตามวันรับรถ', path: '/inquiry/by-receiving-date' },
      { name: 'สต๊อกคงเหลือ ณ วันที่', path: '/inquiry/stock-on-date' },
      { name: 'สอบถามสต๊อกรถ', path: '/inquiry/vehicle-stock' },
      { name: 'สอบถามสต๊อกพร้อมขาย', path: '/inquiry/sellable-stock' },
      { name: 'สอบถามรถระหว่างโอน', path: '/inquiry/in-transit' },
    ]),
    createModule(8, 'จัดการของแถม/อะไหล่', '/premiums', [
      { name: 'สต๊อกของแถม/อะไหล่', path: '/premiums' },
      { name: 'รับของแถม/อะไหล่', path: '/premiums/receive' },
      { name: 'ขายของแถม/อะไหล่', path: '/premiums/sales' },
      { name: 'โอนย้ายของแถม/อะไหล่', path: '/premiums/transfer' },
      { name: 'ของแถม/อะไหล่ระหว่างโอน', path: '/premiums/in-transit' },
      { name: 'คืน/เปลี่ยนของแถม', path: '/premiums/return-exchange' },
      { name: 'ปรับปรุงสต๊อกของแถม', path: '/premiums/adjustment' },
      { name: 'ออกใบเบิกสินค้า', path: '/premiums/withdrawal' },
      { name: 'บันทึกเบิกของแถม+อุปกรณ์', path: '/premiums/equipment-gift-withdrawal' },
      { name: 'รับคืนจากการเบิกอุปกรณ์+แถม', path: '/premiums/withdrawal-return' },
      { name: 'ของแถมค้างส่ง', path: '/premiums/backlog' },
      { name: 'ค่าเสื่อมราคาสต๊อก', path: '/premiums/depreciation' },
      { name: 'ปรับปรุงราคาของแถม', path: '/premiums/price-update' },
      { name: 'การเคลื่อนไหวสินค้า', path: '/premiums/inquiry/product-movement' },
      { name: 'สินค้า Stock in transit', path: '/premiums/inquiry/stock-in-transit' },
      { name: 'สอบถามสินค้าคงเหลือ', path: '/premiums/inquiry/stock-balance' },
      { name: 'ใบเบิกที่ยังไม่ออกใบกำกับภาษี', path: '/premiums/inquiry/withdrawal-no-invoice' },
      { name: 'รายงานของแถม/อะไหล่', path: '/premiums/reports' },
    ]),
  ];

  enableDevBypass({
    account: MOCK_DEV_ACCOUNT,
    modules: MOCK_DEV_MODULES,
  });

  const buildMockAxiosResponse = (config: InternalAxiosRequestConfig): AxiosResponse => {
    const url = config.url || '';
    const method = config.method || 'get';
    const data = resolveMockResponse(url, method, config.data);

    return {
      data,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };

  http.interceptors.request.use((config) => {
    const url = config.url || '';
    if (!isInterceptableRequest(url)) {
      return config;
    }

    config.adapter = async () => buildMockAxiosResponse(config);
    return config;
  });

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;

    if (!isInterceptableRequest(url)) {
      return originalFetch(input, init);
    }

    const method = init?.method || (input instanceof Request ? input.method : 'GET');
    const body = init?.body ?? (input instanceof Request ? input.body : undefined);
    const mockData = resolveMockResponse(url, method, body);

    return new Response(JSON.stringify(mockData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  console.info('[bypass] เปิด dev bypass — API ทั้งหมดอ่านจาก local mock');
}
