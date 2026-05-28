// หน้านี้เป็นหน้ารวมรายงานการขาย แสดงเมนูเลือกหมวดรายงานต่างๆ
// นำเข้า ScrollToTop จาก ../../../stock/components
// นำเข้าไอคอนจาก react-icons/tb และ Link จาก react-router-dom

import {
  TbArrowsTransferDown,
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
  TbClockHour4,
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
  cardGlow: 'hover:shadow-orange-200/70',
};

const reportCategories: ReportCategory[] = [
  {
    id: 'booking',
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
    <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)]">
      {/* Header Bannerr */}
      <div className="relative overflow-hidden bg-white p-10 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-orange-500 text-white rounded-2xl shadow-lg shadow-orange-100">
                <TbChartBar size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-semibold text-gray-800 tracking-tight">รายงานระบบการขาย</h1>
                <p className="text-gray-500 font-medium mt-1">
                  เลือกดูรายงานที่ต้องการ เพื่อวิเคราะห์ข้อมูลและติดตามผลการดำเนินงานของระบบการขาย
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {reportCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => document.getElementById(cat.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 hover:bg-orange-500 hover:text-white text-gray-600 rounded-2xl text-[13px] font-bold border border-gray-100 transition-all shadow-sm hover:shadow-lg hover:shadow-orange-200"
              >
                <cat.icon size={18} />
                {cat.categoryLabel.replace('หมวด', '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Categories Sections */}
      <div className="space-y-12 pb-10">
        {reportCategories.map((category) => {
          const CategoryIcon = category.icon;
          const sectionTagClassName = `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.softText}`;
          const sectionIconClassName = `p-3 rounded-2xl shadow-sm border ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.iconText}`;

          return (
            <section
              key={category.id}
              id={category.id}
              className={`scroll-mt-28 space-y-6 rounded-[32px] border bg-white p-6 shadow-sm md:p-8 ${category.tone.softBorder}`}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={sectionIconClassName}>
                    <CategoryIcon size={24} />
                  </div>
                  <div>
                    <div className={sectionTagClassName}>{category.categoryLabel}</div>
                    <h2 className="text-[18px] font-bold text-gray-800 tracking-tight">{category.title}</h2>
                    <p className="text-sm font-medium text-gray-500 mt-1">{category.subtitle}</p>
                  </div>
                </div>
                <div className="text-sm text-gray-500 max-w-3xl lg:text-right">{category.description}</div>
              </div>

              <div className="flex items-center gap-4">
                <div className={sectionTagClassName}>
                  <TbClockHour4 size={14} />
                  {category.items.length} รายการรายงาน
                </div>
                <div className="h-px flex-1 bg-gray-200"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {category.items.map((item) => {
                  const ItemIcon = item.icon;
                  const cardClassName = `group bg-white p-8 rounded-3xl border shadow-sm transition-all duration-300 active:scale-[0.98] flex flex-col items-start gap-5 relative overflow-hidden ${category.tone.softBorder} hover:shadow-xl ${category.tone.cardGlow}`;

                  return (
                    <Link key={item.title} to={item.path} className={cardClassName}>
                      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2 transition-colors ${category.tone.iconBg}`} />

                      <div className={`p-4 rounded-2xl transition-all duration-300 ${category.tone.iconBg} ${category.tone.iconText} group-hover:text-white group-hover:bg-orange-500 group-hover:shadow-lg group-hover:rotate-6`}>
                        <ItemIcon size={28} />
                      </div>

                      <div className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.softText}`}>
                        {category.categoryLabel}
                      </div>

                      <div className="relative z-10 w-full">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1.5 transition-colors group-hover:text-orange-600">
                          {item.title}
                        </h3>
                        <p className="text-sm font-medium text-gray-500 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-auto w-full pt-4 border-t border-gray-50 flex items-center justify-between text-[11px] font-bold text-gray-400 group-hover:text-gray-800 transition-colors uppercase tracking-[0.1em]">
                        <span>เรียกดูรายงาน</span>
                        <TbArrowsTransferDown className="transition-all -rotate-90 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <ScrollToTop />
    </div>
  );
};

export { SalesReportHubPage as SalesReport };
export default SalesReportHubPage;
