import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ScrollToTop, 
  PageHeader, 
  BodyText, 
} from '@/components';
import { getCategoryBadgeStyle } from '@/utils';
import { 
  TbChartBar,
  TbCurrencyBaht,
  TbUsers,
  TbBookmarkPlus,
  TbBookmarkMinus,
  TbBookmarkOff,
  TbBookmark,
  TbKeyOff,
  TbMoneybag,
  TbHeartHandshake,
  TbUsersGroup,
  TbPasswordUser,
  TbBuildingBank,
  TbFilePencil,
  TbActivity,
  TbGift,
  TbFileCheck,
  TbOutbound,
  TbChevronRight,
  TbLayoutGrid,
  TbList,
  TbClockHour4,
  TbX,
  TbRefresh,
  TbFlame,
  TbFilter,
  TbDatabase,
  TbLayersIntersect,
  TbPlayerPlay,
  TbCloudDownload,
  TbTable,
  TbSearch,
  TbClockHour4
} from 'react-icons/tb';

type ReportItem = {
  title: string;
  description: string;
  icon: React.ElementType;
  path: string;
  isExcel?: boolean;
  featured?: boolean;
  fieldsCount?: number;
  columns?: string[];
  parameters?: string[];
  estimatedTime?: string;
  primaryTable?: string;
};

type ReportCategory = {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  items: ReportItem[];
};

const reportCategories: ReportCategory[] = [
  {
    id: 'booking',
    categoryLabel: 'ระบบการจอง',
    title: 'รายงานระบบการจอง',
    subtitle: 'ประวัติการรับจองและสถานะรถจอง',
    description: 'รวมรายงานที่เกี่ยวกับการจองรถ ทั้งการรับจอง รถจองไม่ระบุตัวถัง รถจองที่ยังไม่ได้ขาย และการขายรถจอง',
    icon: TbBookmark,
    items: [
      {
        title: 'รายงานการรับจองรถ',
        description: 'ตรวจสอบการจองโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkPlus,
        path: '/sales/sales-report/booking/received',
        featured: true,
        fieldsCount: 7,
        columns: ['วันที่จอง', 'เลขที่ใบจอง', 'รหัสลูกค้า', 'ชื่อ-นามสกุล', 'ยี่ห้อ/รุ่น', 'เงินมัดจำ', 'พนักงานขาย'],
        parameters: ['ช่วงวันที่จอง', 'สาขา', 'ประเภทสินค้า', 'พนักงานขาย'],
        estimatedTime: '< 1.2 วินาที',
        primaryTable: 'sl_booking'
      },
      {
        title: 'รายงานการจองรถจองไม่ระบุตัวถัง',
        description: 'ตรวจสอบรถจองแบบไม่ระบุตัวถังโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkMinus,
        path: '/sales/sales-report/booking/no-chassis',
        fieldsCount: 6,
        columns: ['เลขที่จอง', 'วันที่จอง', 'ชื่อลูกค้า', 'ยี่ห้อ/รุ่นที่จอง', 'สีรถที่ระบุ', 'ยอดมัดจำ'],
        parameters: ['สาขา', 'ช่วงวันที่จอง'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'sl_booking'
      },
      {
        title: 'รายงานการรถจองยังไม่ได้ขาย',
        description: 'ตรวจสอบรถจองที่ยังไม่ได้ขายโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkOff,
        path: '/sales/sales-report/booking/reserved',
        featured: true,
        fieldsCount: 7,
        columns: ['เลขที่จอง', 'วันที่จอง', 'ลูกค้า', 'รถยนต์', 'เลขตัวถังเป้าหมาย', 'เงินมัดจำ', 'อายุใบจอง (วัน)'],
        parameters: ['สาขา', 'ยี่ห้อรถ'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'sl_booking & st_vehicle'
      },
      {
        title: 'รายงานการขายรถจอง',
        description: 'ส่งออกข้อมูลการขายรถจองโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmark,
        path: '/sales/sales-report/booking/unsold',
        fieldsCount: 7,
        columns: ['เลขที่ขาย', 'วันที่ขาย', 'เลขที่ใบจอง', 'ลูกค้า', 'เลขตัวถัง', 'ราคาขาย', 'ส่วนลด'],
        parameters: ['ช่วงวันที่ขาย', 'สาขา'],
        estimatedTime: '< 1.8 วินาที',
        primaryTable: 'sl_sale_order & sl_booking'
      },
    ]
  },
  {
    id: 'sales-audit',
    categoryLabel: 'การขาย (ตรวจสอบ)',
    title: 'รายงานการขาย (ตรวจสอบ)',
    subtitle: 'ตรวจสอบข้อมูลการขายทุกประเภท',
    description: 'รวมรายงานสำหรับตรวจสอบการขายสด สินเชื่อ ผ่อนชำระ เช่าซื้อ ไฟแนนซ์ และผู้ค้ำประกัน',
    icon: TbChartBar,
    items: [
      {
        title: 'รายงานขายสด สินเชื่อ',
        description: 'ตรวจสอบข้อมูลการขายสดและสินเชื่อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbCurrencyBaht,
        path: '/sales/sales-report/sale-check',
        featured: true,
        fieldsCount: 7,
        columns: ['วันที่สัญญา', 'เลขที่สัญญา', 'ลูกค้า', 'เลขตัวถัง', 'ราคารถ', 'เงินดาวน์', 'ยอดจัด'],
        parameters: ['ช่วงวันทำสัญญา', 'สาขา'],
        estimatedTime: '< 2.0 วินาที',
        primaryTable: 'sl_sale_order'
      },
      {
        title: 'รายงานการขายผ่อน เช่าซื้อ',
        description: 'ตรวจสอบข้อมูลการขายผ่อนและเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbKeyOff,
        path: '/sales/sales-report/sale-check/installment',
        fieldsCount: 8,
        columns: ['เลขที่สัญญา', 'ผู้เช่าซื้อ', 'ยี่ห้อ/รุ่นรถ', 'ค่างวดคงเหลือ', 'จำนวนงวดทั้งหมด', 'เงินต้นคงเหลือ', 'ดอกเบี้ยค้าง', 'เบี้ยปรับสะสม'],
        parameters: ['ช่วงวันที่ทำสัญญา', 'สาขา', 'ประเภทสัญญา'],
        estimatedTime: '< 2.5 วินาที',
        primaryTable: 'sl_contract & sl_installment'
      },
      {
        title: 'รายงานการส่งไฟแนนซ์',
        description: 'ตรวจสอบข้อมูลการส่งไฟแนนซ์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbMoneybag,
        path: '/sales/sales-report/sale-check/finance',
        fieldsCount: 7,
        columns: ['รหัสการส่ง', 'วันที่ยื่นขอ', 'ชื่อลูกค้า', 'สถาบันการเงิน', 'ยอดขอสินเชื่อ', 'สถานะอนุมัติ', 'ผู้อนุมัติ'],
        parameters: ['ช่วงวันที่ยื่น', 'ไฟแนนซ์ปลายทาง', 'สถานะการอนุมัติ'],
        estimatedTime: '< 1.8 วินาที',
        primaryTable: 'sl_loan_application'
      },
      {
        title: 'รายงานการขายส่งเอเย่นต์',
        description: 'ตรวจสอบข้อมูลการขายส่งเอเย่นต์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbHeartHandshake,
        path: '/sales/sales-report/sale-check/agent',
        fieldsCount: 6,
        columns: ['วันที่ส่งเอเย่นต์', 'ชื่อเอเย่นต์/ตัวแทน', 'จำนวนรถที่ขาย', 'ยอดขายรวม', 'ส่วนลดจ่าย', 'ยอดขายสุทธิ'],
        parameters: ['ช่วงเวลาทำสัญญา', 'รหัสเอเย่นต์', 'สาขาต้นทาง'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'sl_agent_sales'
      },
      {
        title: 'รายงานผู้ค้ำประกันเช่าซื้อ',
        description: 'ตรวจสอบข้อมูลผู้ค้ำประกันเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbUsersGroup,
        path: '/sales/sales-report/sale-check/guarantor',
        fieldsCount: 6,
        columns: ['เลขที่สัญญา', 'ผู้เช่าซื้อ', 'ชื่อผู้ค้ำประกัน', 'ความสัมพันธ์', 'เบอร์ติดต่อผู้ค้ำ', 'ที่อยู่ผู้ค้ำประกัน'],
        parameters: ['ช่วงสัญญา', 'สาขา'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'sl_guarantor'
      },
    ]
  },
  {
    id: 'sales-account',
    categoryLabel: 'การขาย (บัญชี)',
    title: 'รายงานการขาย (บัญชี)',
    subtitle: 'ส่งออกข้อมูลการขายสำหรับงานบัญชี',
    description: 'รวมรายงานสำหรับส่งออกข้อมูลการขายสด สินเชื่อ ผ่อนชำระ เช่าซื้อ และไฟแนนซ์เพื่อใช้ในงานบัญชี',
    icon: TbBuildingBank,
    items: [
      {
        title: 'รายงานขายสด สินเชื่อ (Excel)',
        description: 'ส่งออกข้อมูลการขายสดและสินเชื่อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbCurrencyBaht,
        path: '/sales/sales-report/sale-account/cash-credit',
        isExcel: true,
        fieldsCount: 9,
        columns: ['เลขที่สัญญา', 'วันที่ทำรายการ', 'รหัสลูกค้า', 'ชื่อลูกค้า', 'ราคารถก่อนภาษี', 'VAT', 'ราคาขายรวมภาษี', 'เลขกำกับภาษี', 'สาขา'],
        parameters: ['ช่วงวันที่ขาย', 'สาขา', 'ประเภทสินค้า'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'sl_sale_order'
      },
      {
        title: 'รายงานการขายผ่อน เช่าซื้อ (Excel)',
        description: 'ส่งออกข้อมูลการขายผ่อนและเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbKeyOff,
        path: '/sales/sales-report/sale-account/installment',
        isExcel: true,
        fieldsCount: 10,
        columns: ['เลขที่สัญญา', 'วันที่สัญญา', 'ผู้เช่าซื้อ', 'ผู้ค้ำประกัน', 'เงินดาวน์', 'ดอกเบี้ยรวม', 'เงินต้นรวม', 'ค่างวดต่อเดือน', 'จำนวนงวด', 'สถานะสัญญา'],
        parameters: ['ช่วงวันที่เปิดสัญญา', 'สาขา'],
        estimatedTime: '< 2.2 วินาที',
        primaryTable: 'sl_contract'
      },
      {
        title: 'รายงานการส่งไฟแนนซ์ (Excel)',
        description: 'ส่งออกข้อมูลการส่งไฟแนนซ์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbMoneybag,
        path: '/sales/sales-report/sale-account/finance',
        isExcel: true,
        fieldsCount: 8,
        columns: ['เลขที่อ้างอิง', 'วันที่ยื่นขอ', 'ลูกค้า', 'ไฟแนนซ์', 'ยอดจัดอนุมัติ', 'คอมมิชชั่นไฟแนนซ์', 'ยอดเงินสุทธิที่รับ', 'วันที่รับเงิน'],
        parameters: ['ช่วงวันที่ยื่น', 'สาขา', 'สถานะสัญญารับเงิน'],
        estimatedTime: '< 1.8 วินาที',
        primaryTable: 'sl_loan_application'
      },
      {
        title: 'รายงานการขายส่งเอเย่นต์ (Excel)',
        description: 'ส่งออกข้อมูลการขายส่งเอเย่นต์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbHeartHandshake,
        path: '/sales/sales-report/sale-account/agent',
        isExcel: true,
        fieldsCount: 8,
        columns: ['วันที่ส่งเอเย่นต์', 'รหัสตัวแทน', 'ชื่อร้านค้า/ตัวแทน', 'เลขตัวถัง', 'ราคาทุนเอเย่นต์', 'ภาษีมูลค่าเพิ่ม', 'ยอดรวมจ่าย', 'เลขที่ใบกำกับเอเย่นต์'],
        parameters: ['ช่วงวันที่ทำรายการ', 'สาขา'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'sl_agent_sales'
      },
    ]
  },
  {
    id: 'customer',
    categoryLabel: 'ประวัติลูกค้า',
    title: 'รายงานลูกค้าและประวัติการเปลี่ยนรหัส',
    subtitle: 'ประวัติลูกค้าและการเปลี่ยนรหัสลูกค้า',
    description: 'ตรวจสอบรายละเอียดประวัติลูกค้าทั้งใหม่และเก่า รวมถึงประวัติการเปลี่ยนรหัสลูกค้า',
    icon: TbUsers,
    items: [
      {
        title: 'รายงานประวัติลูกค้า',
        description: 'ตรวจสอบรายละเอียดประวัติลูกค้าใหม่และเก่า',
        icon: TbUsers,
        path: '/sales/sales-report/customer-history',
        fieldsCount: 8,
        columns: ['รหัสลูกค้า', 'เลขบัตรประชาชน', 'ชื่อ-นามสกุล', 'เบอร์โทรศัพท์', 'ที่อยู่ตามทะเบียนบ้าน', 'ที่อยู่จัดส่งเอกสาร', 'วันที่ลงทะเบียน', 'จำนวนสัญญารวม'],
        parameters: ['วันที่สมัครสมาชิก', 'สาขาหลัก', 'ค้นหาชื่อ/เลขบัตร'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'ctm_customer'
      },
      {
        title: 'รายงานการเปลี่ยนรหัสลูกค้า',
        description: 'ส่งออกรายงานประวัติการเปลี่ยนรหัสลูกค้าโดยกรอกเลขที่สัญญา และเลือกช่วงเวลา',
        icon: TbPasswordUser,
        path: '/sales/sales-report/customer-change-id',
        fieldsCount: 6,
        columns: ['วันที่บันทึกการเปลี่ยน', 'เลขที่สัญญาอ้างอิง', 'รหัสลูกค้าเดิม', 'รหัสลูกค้าใหม่', 'เหตุผลการแก้ไข', 'พนักงานผู้บันทึก'],
        parameters: ['ช่วงวันที่ทำรายการ', 'เลขที่สัญญา'],
        estimatedTime: '< 0.8 วินาที',
        primaryTable: 'ctm_customer_history'
      },
    ]
  },
  {
    id: 'contract',
    categoryLabel: 'สรุปสัญญา',
    title: 'รายงานสรุปสัญญาและสรุปรายได้',
    subtitle: 'สรุปสัญญาส่งธนาคารและรายได้รายเดือน',
    description: 'สรุปข้อมูลสัญญาที่ต้องนำส่งธนาคาร และสรุปรายได้ประจำเดือนแยกรายสัญญาเพื่อความถูกต้อง',
    icon: TbFilePencil,
    items: [
      {
        title: 'รายงานสรุปสัญญานำส่งธนาคาร',
        description: 'สรุปข้อมูลสัญญาที่ต้องนำส่งธนาคารโดยเลือกช่วงเวลา สาขา ลูกหนี้ ณ วันที่ และอื่นๆ',
        icon: TbBuildingBank,
        path: '/sales/sales-report/contract-summary/bank',
        featured: true,
        fieldsCount: 8,
        columns: ['เลขที่สัญญา', 'วันที่ทำรายการ', 'ผู้เช่าซื้อ', 'ยอดค้างเงินกู้', 'จำนวนงวดค้าง', 'อัตราดอกเบี้ย', 'เงินดาวน์จริง', 'สถานะสัญญา'],
        parameters: ['ลูกหนี้ ณ วันที่', 'สาขาที่รับผิดชอบ', 'พอร์ตหนี้ธนาคาร'],
        estimatedTime: '< 2.0 วินาที',
        primaryTable: 'sl_contract_bank'
      },
      {
        title: 'รายงานสรุปรายได้ประจำเดือนรายสัญญา',
        description: 'สรุปรายได้ประจำเดือนแยกรายสัญญาโดยเลือกช่วงเวลา ต้นสัญญา ปลายสัญญา และอื่นๆ ',
        icon: TbFilePencil,
        path: '/sales/sales-report/contract-summary/monthly-income',
        fieldsCount: 7,
        columns: ['รหัสงวดบัญชี', 'วันที่รับชำระ', 'เลขที่สัญญา', 'ชื่อผู้ชำระเงิน', 'จำนวนค่างวดรวม', 'หักเงินต้น', 'หักดอกเบี้ยรับ'],
        parameters: ['ช่วงวันที่รับชำระ', 'ช่วงรหัสสัญญา', 'ประเภทรายได้'],
        estimatedTime: '< 1.8 วินาที',
        primaryTable: 'sl_payment_receipt'
      },
    ]
  },
  {
    id: 'other',
    categoryLabel: 'รายงานอื่นๆ',
    title: 'รายงานอื่นๆ เพิ่มเติม',
    subtitle: 'รายงานประกอบการอนุมัติและประวัติต่างๆ',
    description: 'รวมรายงานเบ็ดเตล็ดสำหรับตรวจสอบสถานะสัญญา การเบิกอุปกรณ์ การอนุมัติสินเชื่อ และสัญญาที่ย้ายออกจากระบบ',
    icon: TbActivity,
    items: [
      {
        title: 'รายงานสถานะสัญญาเช่าซื้อ',
        description: 'ตรวจสอบสถานะสัญญาเช่าซื้อโดยเลือกช่วงเวลา สาขา กลุ่มสินค้า กลุ่มลูกค้า วันที่ และอื่นๆ',
        icon: TbActivity,
        path: '/sales/sales-report/sale-other/status-report',
        fieldsCount: 8,
        columns: ['เลขที่สัญญา', 'ผู้เช่าซื้อ', 'สถานะสัญญาวันนี้', 'วันที่ปรับสถานะล่าสุด', 'สาขา', 'ยอดรวมผ่อนชำระ', 'ยอดหนี้ค้างชำระ', 'พนักงานดูแล'],
        parameters: ['ข้อมูล ณ วันที่', 'สาขา', 'กลุ่มลูกค้าเป้าหมาย'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'sl_contract'
      },
      {
        title: 'รายงานเบิกอุปกรณ์และของแถม',
        description: 'ตรวจสอบการเบิกอุปกรณ์และของแถมโดยเลือกช่วงเวลา รหัสลูกค้า ประเภทของแถม และอื่นๆ',
        icon: TbGift,
        path: '/sales/sales-report/sale-other/equipment-gift',
        fieldsCount: 7,
        columns: ['วันที่เบิกของแถม', 'เลขที่อ้างอิงเบิก', 'ชื่อลูกค้าผู้รับ', 'รหัสอุปกรณ์ของแถม', 'ชื่อของแถม', 'จำนวนเบิก', 'ผู้ดำเนินการจ่าย'],
        parameters: ['ช่วงวันที่เบิก', 'สาขา', 'ประเภทของแถม'],
        estimatedTime: '< 1.2 วินาที',
        primaryTable: 'sl_accessories_withdrawal'
      },
      {
        title: 'รายงานอนุมัติสินเชื่อ',
        description: 'ตรวจสอบการอนุมัติสินเชื่อโดยเลือกช่วงเวลา สาขา เงื่อนไข และอื่นๆ',
        icon: TbFileCheck,
        path: '/sales/sales-report/sale-other/approve',
        featured: true,
        fieldsCount: 7,
        columns: ['เลขที่ใบขอ', 'วันที่เสนอขอ', 'ชื่อลูกค้า', 'เงินดาวน์ (%)', 'ยอดอนุมัติกู้', 'วันที่อนุมัติจริง', 'พนักงานผู้อนุมัติ'],
        parameters: ['ช่วงวันที่อนุมัติ', 'สาขา', 'ผลอนุมัติ (ผ่าน/ไม่ผ่าน)'],
        estimatedTime: '< 1.4 วินาที',
        primaryTable: 'sl_loan_application'
      },
      {
        title: 'รายงานสัญญาที่ย้ายออกจากระบบ',
        description: 'ตรวจสอบสัญญาที่ย้ายออกจากระบบโดยเลือกช่วงเวลา สาขา เงื่อนไข และอื่นๆ',
        icon: TbOutbound,
        path: '/sales/sales-report/sale-other/moved-out',
        fieldsCount: 7,
        columns: ['เลขที่สัญญาเดิม', 'วันที่โอนย้ายออก', 'ผู้เช่าซื้อ', 'ยอดหนี้คงเหลือยกยอด', 'สาขาต้นทาง', 'ระบบปลายทางโอนย้าย', 'พนักงานบันทึก'],
        parameters: ['ช่วงวันที่ย้ายออก', 'สาขา'],
        estimatedTime: '< 1.1 วินาที',
        primaryTable: 'sl_moved_out_contracts'
      },
    ]
  }
];

const getCategoryBadgeStyle = (categoryId: string) => {
  switch (categoryId) {
    case 'sales-daily':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'sales-audit':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'sales-receipt':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'sales-account':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'customer':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'sales-other':
      return 'bg-slate-50 text-slate-700 border-slate-200';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

const SalesReportHubPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showOnlyExcel, setShowOnlyExcel] = useState<boolean>(false);
  const [showOnlyFeatured, setShowOnlyFeatured] = useState<boolean>(false);
  const [selectedReportPath, setSelectedReportPath] = useState<string>('');

  const allReports = useMemo(() => {
    return reportCategories.flatMap(category => 
      category.items.map(item => ({
        ...item,
        categoryId: category.id,
        categoryLabel: category.categoryLabel
      }))
    );
  }, []);

  const filteredReports = useMemo(() => {
    return allReports.filter(report => {
      const matchesTab = activeTab === 'all' || report.categoryId === activeTab;
      const matchesExcel = !showOnlyExcel || report.isExcel;
      const matchesFeatured = !showOnlyFeatured || report.featured;
      const matchesSearch = searchQuery === '' || 
        report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesExcel && matchesFeatured && matchesSearch;
    });
  }, [allReports, activeTab, searchQuery, showOnlyExcel, showOnlyFeatured]);

  useEffect(() => {
    if (filteredReports.length > 0) {
      const isStillInList = filteredReports.some(r => r.path === selectedReportPath);
      if (!isStillInList) {
        setSelectedReportPath(filteredReports[0]?.path ?? '');
      }
    } else {
      setSelectedReportPath('');
    }
  }, [filteredReports, selectedReportPath]);

  const selectedReport = useMemo(() => {
    return allReports.find(r => r.path === selectedReportPath) || null;
  }, [allReports, selectedReportPath]);

  const featuredReportsCount = allReports.filter(r => r.featured).length;
  const totalReportsCount = allReports.length;
  const excelReportsCount = allReports.filter(r => r.isExcel).length;

  const handleResetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setShowOnlyExcel(false);
    setShowOnlyFeatured(false);
  };

  const handleReportClick = (report: typeof allReports[0]) => {
    setSelectedReportPath(report.path);
    if (window.innerWidth < 1024) {
      navigate(report.path);
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-140px)] flex flex-col gap-6 p-8 max-w-[1600px] mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <PageHeader 
          icon={TbChartBar}
          title="ศูนย์รายงานระบบฝ่ายขาย"
          breadcrumbs={[
            { label: 'ฝ่ายขาย', onClick: () => navigate('/sales') },
            { label: 'ศูนย์รวมรายงาน', active: true }
          ]}
          // className="border-b-0 pb-0"
        />
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { setShowOnlyFeatured(!showOnlyFeatured); setShowOnlyExcel(false); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              showOnlyFeatured 
                ? 'bg-orange-50 border-orange-200 text-orange-600 shadow-sm' 
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <TbFlame size={15} />
            รายงานแนะนำ ({featuredReportsCount})
          </button>
          <button 
            onClick={() => { setShowOnlyExcel(!showOnlyExcel); setShowOnlyFeatured(false); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              showOnlyExcel 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm' 
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <TbCloudDownload size={15} />
            นำออก Excel ({excelReportsCount})
          </button>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              activeTab === 'all' 
                ? 'bg-slate-900 border-slate-900 text-white shadow-sm shadow-slate-950/20' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <TbLayoutGrid size={15} /> 
            <span>รายงานการขายทั้งหมด</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${activeTab === 'all' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}>
              {totalReportsCount}
            </span>
          </button>
          
          {reportCategories.map(cat => {
            const CatIcon = cat.icon;
            const isActive = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  isActive 
                    ? 'bg-primary-500 border-primary-500 text-white shadow-sm shadow-primary-500/10' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <CatIcon size={15} /> 
                <span>{cat.categoryLabel}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${isActive ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}>
                  {cat.items.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0 self-start xl:self-auto">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-sm shadow-slate-950/15">
            <TbActivity size={14} className="text-primary-400 animate-pulse" />
            <BodyText as="span" className="text-xs font-bold text-white leading-none">
              รายงานพร้อมใช้งาน: <span className="font-mono text-primary-400 text-sm font-black">{filteredReports.length}</span> รายการ
            </BodyText>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 w-full space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="relative w-full max-w-sm group">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาตามชื่อรายงานหรือรายละเอียด..."
                className="w-full pl-11 pr-9 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-slate-50/50 hover:bg-slate-50/80 focus:bg-white transition-all shadow-sm h-[38px]"
              />
              <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={16} />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <TbX size={16} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {(searchQuery || showOnlyExcel || showOnlyFeatured || activeTab !== 'all') && (
                <button 
                  onClick={handleResetFilters}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                >
                  <TbRefresh size={14} />
                  ล้างตัวกรอง
                </button>
              )}

              <div className="flex items-center bg-slate-50 border border-slate-200 p-0.5 rounded-xl">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all cursor-pointer ${viewMode === 'grid' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  title="แสดงแบบการ์ดตาราง"
                >
                  <TbLayoutGrid size={15} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all cursor-pointer ${viewMode === 'list' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  title="แสดงแบบรายการยาว"
                >
                  <TbList size={15} />
                </button>
              </div>
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50">
              <TbSearch size={44} className="text-slate-300 animate-bounce duration-1000" />
              <p className="mt-4 text-sm font-bold text-slate-700">ไม่พบรายงานขายที่คุณค้นหา</p>
              <p className="mt-1 text-xs font-medium text-slate-400 text-center max-w-[280px]">
                ลองพิมพ์คำค้นหาใหม่อีกครั้ง หรือเลือกสลับตามหมวดหมู่ด้านบน
              </p>
              <button 
                onClick={handleResetFilters}
                className="mt-5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                ดูรายงานทั้งหมด
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredReports.map(report => {
                const ItemIcon = report.icon;
                const isSelected = selectedReportPath === report.path;
                return (
                  <div
                    key={report.path}
                    onClick={() => handleReportClick(report)}
                    className={`group relative p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                      isSelected 
                        ? 'border-primary-500 bg-primary-50/20 shadow-md ring-1 ring-primary-500/20' 
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
                    }`}
                  >
                    {report.featured && (
                      <span className="absolute top-4 right-4 flex items-center gap-1 text-[9px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        <TbFlame size={10} />
                        แนะนำ
                      </span>
                    )}

                    <div className="flex gap-4 items-start pr-12">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        isSelected 
                          ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/10' 
                          : 'bg-slate-50 border-slate-200 text-slate-500 group-hover:bg-primary-50 group-hover:border-primary-200 group-hover:text-primary-600 transition-colors'
                      }`}>
                        <ItemIcon size={20} />
                      </div>
                      
                      <div className="min-w-0">
                        <div className="text-slate-400 font-bold text-[9px] uppercase tracking-wider leading-none">
                          {report.categoryLabel}
                        </div>
                        <h3 className="text-slate-800 font-bold text-sm mt-1.5 group-hover:text-primary-700 transition-colors leading-tight">
                          {report.title}
                        </h3>
                        <p className="text-slate-500 text-xs font-medium mt-1.5 line-clamp-2 leading-relaxed">
                          {report.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-bold">
                      <span className="flex items-center gap-1">
                        <TbDatabase size={12} />
                        {report.primaryTable}
                      </span>
                      <span className="text-slate-400 group-hover:text-primary-500 transition-colors flex items-center gap-1 font-bold">
                        เรียกดูรายงาน
                        <TbChevronRight size={12} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {filteredReports.map(report => {
                  const ItemIcon = report.icon;
                  const isSelected = selectedReportPath === report.path;
                  return (
                    <div
                      key={report.path}
                      onClick={() => handleReportClick(report)}
                      className={`flex items-center gap-6 p-4 hover:bg-slate-50/50 transition-all cursor-pointer ${
                        isSelected ? 'bg-primary-50/20' : ''
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                        isSelected 
                          ? 'bg-primary-500 border-primary-500 text-white' 
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}>
                        <ItemIcon size={18} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border uppercase ${getCategoryBadgeStyle(report.categoryId)}`}>
                            {report.categoryLabel}
                          </span>
                          {report.featured && (
                            <span className="flex items-center gap-0.5 text-[9px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-1.5 py-0.2 rounded-md uppercase">
                              แนะนำ
                            </span>
                          )}
                        </div>
                        <h4 className="text-slate-800 font-bold text-sm mt-1 truncate">{report.title}</h4>
                      </div>

                      <div className="text-[10px] text-slate-400 font-semibold truncate max-w-[150px] hidden sm:block">
                        <span className="flex items-center gap-1 justify-end">
                          <TbDatabase size={11} />
                          {report.primaryTable}
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-500 font-bold text-right shrink-0">
                        {report.estimatedTime}
                      </div>

                      <div className="shrink-0 text-slate-300 group-hover:text-primary-500 transition-colors">
                        <TbChevronRight size={16} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right side preview panel details */}
        {selectedReport && (
          <div className="w-full lg:w-[400px] shrink-0 bg-slate-50/50 rounded-3xl border border-slate-200 p-6 space-y-6 lg:sticky lg:top-6">
            <div>
              <span className={`text-[9px] font-bold px-2.5 py-1 rounded-lg border uppercase tracking-wider ${getCategoryBadgeStyle(selectedReport.categoryId)}`}>
                {selectedReport.categoryLabel}
              </span>
              <h3 className="text-slate-800 font-bold text-lg mt-3 leading-snug">{selectedReport.title}</h3>
              <p className="text-slate-500 text-xs font-medium mt-2 leading-relaxed">{selectedReport.description}</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-400 flex items-center gap-1.5"><TbClockHour4 size={14} />เวลาดึงข้อมูลเฉลี่ย</span>
                <span className="text-slate-700 font-mono">{selectedReport.estimatedTime}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-400 flex items-center gap-1.5"><TbDatabase size={14} />ฐานข้อมูลหลัก</span>
                <span className="text-slate-700 font-mono">{selectedReport.primaryTable}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-400 flex items-center gap-1.5"><TbLayersIntersect size={14} />จำนวนฟิลด์สรุป</span>
                <span className="text-slate-700 font-mono">{selectedReport.fieldsCount} คอลัมน์</span>
              </div>
            </div>

            {selectedReport.parameters && (
              <div className="space-y-2.5 pt-4 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <TbFilter size={14} className="text-primary-500" />
                  พารามิเตอร์ที่กรองได้
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedReport.parameters.map(param => (
                    <span key={param} className="bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded-lg text-[10px] font-semibold">
                      {param}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedReport.columns && (
              <div className="space-y-2.5 pt-4 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <TbList size={14} className="text-primary-500" />
                  ฟิลด์ข้อมูลที่แสดงในเอกสาร
                </h4>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 list-none pl-0">
                  {selectedReport.columns.map(col => (
                    <li key={col} className="text-[10px] text-slate-500 font-medium flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
                      <span className="truncate">{col}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200">
              <Link 
                to={selectedReport.path}
                className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs rounded-2xl shadow-md shadow-primary-500/10 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group/btn"
              >
                <TbPlayerPlay size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
                เรียกข้อมูลออกรายงาน
              </Link>
            </div>
          </div>
        )}
      </div>

      <ScrollToTop />
    </div>
  );
};

export { SalesReportHubPage as SalesReport };
export default SalesReportHubPage;
