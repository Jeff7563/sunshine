// หน้านี้เป็นหน้ารวมรายงานการขาย แสดงเมนูเลือกหมวดรายงานต่างๆ
// นำเข้า ScrollToTop จาก ../../../stock/components
// นำเข้าไอคอนจาก react-icons/tb และ Link จาก react-router-dom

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
  TbChevronDown,
  TbPoint,
} from 'react-icons/tb';
import { Link } from 'react-router-dom';
import { ScrollToTop } from '../../../stock/components';

type ReportItem = {
  title: string;
  description: string;
  icon: any;
  path: string;
};

type ReportCategory = {
  id: string;
  shortLabel: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: any;
  tone: {
    softBg: string;
    softBorder: string;
    softText: string;
    iconBg: string;
    iconText: string;
    cardGlow: string;
  };
  items: ReportItem[];
};

const orangeTone = {
  softBg: 'bg-orange-50',
  softBorder: 'border-orange-200',
  softText: 'text-orange-700',
  iconBg: 'bg-orange-100',
  iconText: 'text-orange-600',
  cardGlow: '',
};

const reportCategories: ReportCategory[] = [
  {
    id: 'booking',
    shortLabel: 'การจอง',
    categoryLabel: 'หมวดการจอง',
    title: 'รายงานระบบการจอง',
    subtitle: 'ประวัติการรับจองและสถานะรถจอง',
    description: 'รวมรายงานที่เกี่ยวกับการจองรถ ทั้งการรับจอง รถจองไม่ระบุตัวถัง รถจองที่ยังไม่ได้ขาย และการขายรถจอง',
    icon: TbBookmark,
    tone: orangeTone,
    items: [
      {
        title: 'รายงานการรับจองรถ',
        description: 'ตรวจสอบการจองโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkPlus,
        path: '/sales/sales-report/booking/received',
      },
      {
        title: 'รายงานการจองรถจองไม่ระบุตัวถัง',
        description: 'ตรวจสอบรถจองแบบไม่ระบุตัวถังโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkMinus,
        path: '/sales/sales-report/booking/no-chassis',
      },
      {
        title: 'รายงานการรถจองยังไม่ได้ขาย',
        description: 'ตรวจสอบรถจองที่ยังไม่ได้ขายโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkOff,
        path: '/sales/sales-report/booking/reserved',
      },
      {
        title: 'รายงานการขายรถจอง',
        description: 'ส่งออกข้อมูลการขายรถจองโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmark,
        path: '/sales/sales-report/booking/unsold',
      },
    ],
  },
  {
    id: 'sales-audit',
    shortLabel: 'ขาย(ตส.)',
    categoryLabel: 'หมวดการขาย (ตรวจสอบ)',
    title: 'รายงานการขาย (ตรวจสอบ)',
    subtitle: 'ตรวจสอบข้อมูลการขายทุกประเภท',
    description: 'รวมรายงานสำหรับตรวจสอบการขายสด สินเชื่อ ผ่อนชำระ เช่าซื้อ ไฟแนนซ์ และผู้ค้ำประกัน',
    icon: TbChartBar,
    tone: orangeTone,
    items: [
      {
        title: 'รายงานขายสด สินเชื่อ',
        description: 'ตรวจสอบข้อมูลการขายสดและสินเชื่อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbCurrencyBaht,
        path: '/sales/sales-report/sale-check',
      },
      {
        title: 'รายงานการขายผ่อน เช่าซื้อ',
        description: 'ตรวจสอบข้อมูลการขายผ่อนและเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbKeyOff,
        path: '/sales/sales-report/sale-check/installment',
      },
      {
        title: 'รายงานการส่งไฟแนนซ์',
        description: 'ตรวจสอบข้อมูลการส่งไฟแนนซ์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbMoneybag,
        path: '/sales/sales-report/sale-check/finance',
      },
      {
        title: 'รายงานการขายส่งเย่นต์',
        description: 'ตรวจสอบข้อมูลการขายส่งเย่นต์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbHeartHandshake,
        path: '/sales/sales-report/sale-check/agent',
      },
      {
        title: 'รายงานผู้ค้ำประกันเช่าซื้อ',
        description: 'ตรวจสอบข้อมูลผู้ค้ำประกันเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbUsersGroup,
        path: '/sales/sales-report/sale-check/guarantor',
      },
    ],
  },
  {
    id: 'sales-account',
    shortLabel: 'ขาย(บช.)',
    categoryLabel: 'หมวดการขาย (บัญชี)',
    title: 'รายงานการขาย (บัญชี)',
    subtitle: 'ส่งออกข้อมูลการขายสำหรับงานบัญชี',
    description: 'รวมรายงานสำหรับส่งออกข้อมูลการขายสด สินเชื่อ ผ่อนชำระ เช่าซื้อ และไฟแนนซ์เพื่อใช้ในงานบัญชี',
    icon: TbBuildingBank,
    tone: orangeTone,
    items: [
      {
        title: 'รายงานขายสด สินเชื่อ',
        description: 'ส่งออกข้อมูลการขายสดและสินเชื่อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbCurrencyBaht,
        path: '/sales/sales-report/sale-account/cash-credit',
      },
      {
        title: 'รายงานการขายผ่อน เช่าซื้อ',
        description: 'ส่งออกข้อมูลการขายผ่อนและเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbKeyOff,
        path: '/sales/sales-report/sale-account/installment',
      },
      {
        title: 'รายงานการส่งไฟแนนซ์',
        description: 'ส่งออกข้อมูลการส่งไฟแนนซ์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbMoneybag,
        path: '/sales/sales-report/sale-account/finance',
      },
      {
        title: 'รายงานการขายส่งเย่นต์',
        description: 'ส่งออกข้อมูลการขายส่งเย่นต์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbHeartHandshake,
        path: '/sales/sales-report/sale-account/agent',
      },
    ],
  },
  {
    id: 'customer',
    shortLabel: 'ลูกค้า',
    categoryLabel: 'หมวดลูกค้าและประวัติ',
    title: 'รายงานลูกค้าเช่นประวัติ การเปลี่ยนรหัสลูกค้า',
    subtitle: 'ประวัติลูกค้าและการเปลี่ยนรหัส',
    description: 'ตรวจสอบรายละเอียดประวัติลูกค้าทั้งใหม่และเก่า รวมถึงประวัติการเปลี่ยนรหัสลูกค้า',
    icon: TbUsers,
    tone: orangeTone,
    items: [
      {
        title: 'รายงานประวัติลูกค้า',
        description: 'ตรวจสอบรายละเอียดประวัติลูกค้าใหม่และเก่า',
        icon: TbUsers,
        path: '/sales/sales-report/customer-history',
      },
      {
        title: 'รายงานการเปลี่ยนรหัสลูกค้า',
        description: 'ส่งออกรายงานประวัติการเปลี่ยนรหัสลูกค้าโดยกรอกเลขที่สัญญา และเลือกช่วงเวลา',
        icon: TbPasswordUser,
        path: '/sales/sales-report/customer-change-id',
      },
    ],
  },
  {
    id: 'contract',
    shortLabel: 'สรุป',
    categoryLabel: 'หมวดสรุปสัญญา',
    title: 'รายงานสรุปสัญญาและสรุปรายได้ประจำเดือน',
    subtitle: 'สรุปสัญญาส่งธนาคารและรายได้รายเดือน',
    description: 'สรุปข้อมูลสัญญาที่ต้องนำส่งธนาคาร และสรุปรายได้ประจำเดือนแยกรายสัญญา',
    icon: TbFilePencil,
    tone: orangeTone,
    items: [
      {
        title: 'รายงานสรุปสัญญานำส่งธนาคาร',
        description: 'สรุปข้อมูลสัญญาที่ต้องนำส่งธนาคารโดยเลือกช่วงเวลา สาขา ลูกหนี้ ณ วันที่ และอื่นๆ',
        icon: TbBuildingBank,
        path: '/sales/sales-report/contract-summary/bank',
      },
      {
        title: 'รายงานสรุปรายได้ประจำเดือนรายสัญญา',
        description: 'สรุปรายได้ประจำเดือนแยกรายสัญญาโดยเลือกช่วงเวลา ต้นสัญญา ปลายสัญญา และอื่นๆ ',
        icon: TbFilePencil,
        path: '/sales/sales-report/contract-summary/monthly-income',
      },
    ],
  },
  {
    id: 'other',
    shortLabel: 'อื่นๆ',
    categoryLabel: 'หมวดอื่นๆ',
    title: 'รายงานอื่น ๆ',
    subtitle: 'รายงานเพิ่มเติมสำหรับระบบขาย',
    description: 'รวมรายงานเบ็ดเตล็ดสำหรับตรวจสอบสถานะสัญญา การเบิกอุปกรณ์ การอนุมัติสินเชื่อ และสัญญาที่ย้ายออกจากระบบ',
    icon: TbActivity,
    tone: orangeTone,
    items: [
      {
        title: 'รายงานสถานะสัญญาเช่าซื้อ',
        description: 'ตรวจสอบสถานะสัญญาเช่าซื้อโดยเลือกช่วงเวลา สาขา กลุ่มสินค้า กลุ่มลูกค้า วันที่ และอื่นๆ',
        icon: TbActivity,
        path: '/sales/sales-report/sale-other/status-report',
      },
      {
        title: 'รายงานเบิกอุปกรณ์และของแถม',
        description: 'ตรวจสอบการเบิกอุปกรณ์และของแถมโดยเลือกช่วงเวลา รหัสลูกค้า ประเภทของแถม และอื่นๆ',
        icon: TbGift,
        path: '/sales/sales-report/sale-other/equipment-gift',
      },
      {
        title: 'รายงานอนุมัติสินเชื่อ',
        description: 'ตรวจสอบการอนุมัติสินเชื่อโดยเลือกช่วงเวลา สาขา เงื่อนไข และอื่นๆ',
        icon: TbFileCheck,
        path: '/sales/sales-report/sale-other/approve',
      },
      {
        title: 'รายงานสัญญาที่ย้ายออกจากระบบ',
        description: 'ตรวจสอบสัญญาที่ย้ายออกจากระบบโดยเลือกช่วงเวลา สาขา เงื่อนไข และอื่นๆ',
        icon: TbOutbound,
        path: '/sales/sales-report/sale-other/moved-out',
      },
    ],
  },
];

const SalesReportHubPage = () => {
  return (
    <div className="min-h-[calc(100vh-180px)] bg-white px-8 py-6">
      <div className="flex flex-col gap-6 border-b border-gray-200 pb-6 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-white">
              <TbChartBar size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-gray-800 tracking-tight">รายงานระบบการขาย</h1>
              <p className="mt-1 text-sm font-medium text-gray-500">
                เลือกดูรายงานที่ต้องการ เพื่อวิเคราะห์ข้อมูลและติดตามผลการดำเนินงานของระบบการขาย
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-2 xl:max-w-[780px] xl:justify-end">
          {reportCategories.map((category) => {
            const CategoryIcon = category.icon;

            return (
              <details key={category.id} className="group relative min-w-[150px]">
                <summary className="flex list-none items-center justify-between gap-3 rounded-2xl border border-black bg-white px-4 py-2.5 text-[13px] font-bold text-gray-900 transition-colors hover:bg-black hover:text-white [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <CategoryIcon size={18} />
                    {category.shortLabel}
                  </span>
                  <TbChevronDown className="transition-transform group-open:rotate-180" size={16} />
                </summary>

                <div className="absolute right-0 z-20 mt-2 w-[320px] overflow-hidden rounded-2xl border border-black bg-white shadow-lg">
                  <div className="border-b border-gray-200 bg-orange-50 px-4 py-3">
                    <p className="text-sm font-bold text-orange-700">{category.title}</p>
                    <p className="mt-1 text-xs font-medium text-gray-500">{category.subtitle}</p>
                  </div>

                  <div className="py-2">
                    {category.items.map((item) => {
                      const ItemIcon = item.icon;

                      return (
                        <Link
                          key={item.title}
                          to={item.path}
                          className="flex items-start gap-3 px-4 py-3 text-sm text-gray-800 transition-colors hover:bg-black hover:text-white"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                            <ItemIcon size={18} />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold leading-5">{item.title}</div>
                            <div className="mt-1 line-clamp-2 text-xs font-medium text-gray-500 transition-colors group-hover:text-gray-300">
                              {item.description}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </div>

      <div className="py-8">
        <div className="rounded-3xl border border-gray-200 bg-gray-50 px-6 py-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <TbPoint size={28} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-gray-800">เลือกหมวดรายงานจากเมนูด้านบน</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm font-medium text-gray-500">
            ระบบเปลี่ยนเป็นรูปแบบดรอปดาวแบบย่อแล้ว โดยยังคงแยกหมวดเดิมไว้เหมือนเดิมเพื่อให้เข้าถึงรายงานได้เร็วขึ้น
          </p>
        </div>
      </div>
      <ScrollToTop />
    </div>
  );
};

export { SalesReportHubPage as SalesReport };
export default SalesReportHubPage;
