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
} from 'react-icons/tb';

export type ReportItem = {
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

export type ReportCategory = {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  items: ReportItem[];
};

export const reportCategories: ReportCategory[] = [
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

export const getAllReports = () => {
  return reportCategories.flatMap(category => 
    category.items.map(item => ({
      ...item,
      categoryId: category.id,
      categoryLabel: category.categoryLabel
    }))
  );
};

export const getFeaturedReportsCount = () => {
  return getAllReports().filter(r => r.featured).length;
};

export const getExcelReportsCount = () => {
  return getAllReports().filter(r => r.isExcel).length;
};

export const getTotalReportsCount = () => {
  return getAllReports().length;
};
