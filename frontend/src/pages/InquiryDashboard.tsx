import { PageTitle, SectionTitle } from '@/components';
import {
  TbBuildingWarehouse,
  TbCashRegister,
  TbGift,
  TbSearch,
  TbArrowsTransferDown,
  TbClockHour4,
  TbAdjustmentsHorizontal,
  TbCalendarSearch,
  TbCalendarStats,
  TbCar,
  TbChecklist,
  TbTruckDelivery,
  TbFileInvoice,
  TbRosetteDiscountCheck,
  TbHistory,
  TbFileDescription,
  TbPackage,
  TbPackages,
  TbClockExclamation,
  TbRefresh,
} from 'react-icons/tb';
import { Link } from 'react-router-dom';

type InquiryCategory = {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof TbBuildingWarehouse;
  tone: {
    softBg: string;
    softBorder: string;
    softText: string;
    iconBg: string;
    iconText: string;
    cardGlow: string;
  };
  items: Array<{
    title: string;
    description: string;
    icon: typeof TbBuildingWarehouse;
    path?: string;
  }>;
};

const inquiryCategories: InquiryCategory[] = [
  {
    id: 'stock',
    categoryLabel: 'หมวด Stock',
    title: 'แบบสอบถาม Stock สินค้า',
    subtitle: 'คลังสินค้าและสถานะรถในสต็อก',
    description: 'รวมเมนูสอบถามสต็อกสินค้าเพื่อตรวจสอบข้อมูลรถในคลัง สถานะพร้อมขาย การรับเข้า และรายการระหว่างทาง',
    icon: TbBuildingWarehouse,
    tone: {
      softBg: 'bg-primary-50',
      softBorder: 'border-primary-200',
      softText: 'text-primary-700',
      iconBg: 'bg-primary-100',
      iconText: 'text-primary-600',
      cardGlow: 'hover:shadow-primary-200/70',
    },
    items: [
      {
        title: 'สอบถามตามเงื่อนไข',
        description: 'เปิดหน้าสอบถามหลักสำหรับค้นหาสต็อกสินค้าตามตัวกรองที่ต้องการ',
        icon: TbAdjustmentsHorizontal,
        path: '/inquiry',
      },
      {
        title: 'สอบถามตามวันที่รับสินค้า',
        description: 'ตรวจสอบรายการรับเข้าสินค้าตามวันที่และเงื่อนไขที่เกี่ยวข้อง',
        icon: TbCalendarSearch,
        path: '/inquiry/by-receiving-date',
      },
      {
        title: 'สอบถามสต็อก ณ วันที่',
        description: 'ดูภาพรวมสินค้าคงเหลือ ณ วันที่อ้างอิงที่ต้องการตรวจสอบ',
        icon: TbCalendarStats,
        path: '/inquiry/stock-on-date',
      },
      {
        title: 'สอบถามตามเลขตัวถัง / เลขทะเบียน',
        description: 'ค้นหารถรายคันจากเลขตัวถังหรือเลขทะเบียนในระบบสต็อก',
        icon: TbCar,
        path: '/inquiry/vehicle-stock',
      },
      {
        title: 'สอบถามสินค้าพร้อมขาย',
        description: 'ดูรายการรถหรือสินค้าที่อยู่ในสถานะพร้อมขายปัจจุบัน',
        icon: TbChecklist,
        path: '/inquiry/sellable-stock',
      },
      {
        title: 'สอบถามสินค้าระหว่างทาง',
        description: 'ตรวจสอบสินค้าที่กำลังโอนย้ายหรือยังไม่ถึงปลายทาง',
        icon: TbTruckDelivery,
        path: '/inquiry/in-transit',
      },
    ],
  },
  {
    id: 'sell',
    categoryLabel: 'หมวด Sell',
    title: 'แบบสอบถาม Sell',
    subtitle: 'ติดตามข้อมูลการขายและเอกสารที่เกี่ยวข้อง',
    description: 'เตรียมพื้นที่สำหรับเมนูสอบถามงานขาย เช่น สถานะใบขาย การจองรถ ประวัติส่งมอบ และการติดตามเอกสารลูกค้า',
    icon: TbCashRegister,
    tone: {
      softBg: 'bg-primary-50',
      softBorder: 'border-primary-200',
      softText: 'text-primary-700',
      iconBg: 'bg-primary-100',
      iconText: 'text-primary-600',
      cardGlow: 'hover:shadow-primary-200/70',
    },
    items: [
      {
        title: 'สอบถามใบขาย',
        description: 'เตรียมหน้าตรวจสอบใบขายและเอกสารอ้างอิงของงานขาย',
        icon: TbFileInvoice,
      },
      {
        title: 'สอบถามสถานะการจอง',
        description: 'เตรียมพื้นที่สำหรับติดตามสถานะการจองและการอนุมัติ',
        icon: TbRosetteDiscountCheck,
      },
      {
        title: 'สอบถามประวัติส่งมอบ',
        description: 'เตรียมพื้นที่สำหรับตรวจสอบประวัติส่งมอบรถให้ลูกค้า',
        icon: TbHistory,
      },
      {
        title: 'สอบถามเอกสารลูกค้า',
        description: 'เตรียมหน้าสรุปเอกสารประกอบการขายและสถานะการรับเอกสาร',
        icon: TbFileDescription,
      },
    ],
  },
  {
    id: 'premium',
    categoryLabel: 'หมวดของแถม',
    title: 'แบบสอบถามของแถม',
    subtitle: 'รายการของแถม โปรโมชั่น และการเบิกจ่าย',
    description: 'เตรียมพื้นที่สำหรับแบบสอบถามของแถม เพื่อดูสถานะสต็อกของแถม การเบิกจ่าย การคืนสินค้า และรายการค้างส่ง',
    icon: TbGift,
    tone: {
      softBg: 'bg-primary-50',
      softBorder: 'border-primary-200',
      softText: 'text-primary-700',
      iconBg: 'bg-primary-100',
      iconText: 'text-primary-600',
      cardGlow: 'hover:shadow-primary-200/70',
    },
    items: [
      {
        title: 'สอบถามสต็อกของแถม',
        description: 'เตรียมเมนูตรวจสอบจำนวนคงเหลือและสถานะของแถมในคลัง',
        icon: TbPackage,
      },
      {
        title: 'สอบถามการเบิกจ่าย',
        description: 'เตรียมพื้นที่สำหรับค้นหาประวัติการเบิกจ่ายของแถม',
        icon: TbPackages,
      },
      {
        title: 'สอบถามรายการค้างส่ง',
        description: 'เตรียมรายการติดตามของแถมที่ยังส่งมอบไม่ครบหรือรอดำเนินการ',
        icon: TbClockExclamation,
      },
      {
        title: 'สอบถามประวัติรับคืน / แลกเปลี่ยน',
        description: 'เตรียมพื้นที่สำหรับตรวจสอบประวัติรับคืนและเปลี่ยนของแถม',
        icon: TbRefresh,
      },
    ],
  },
];

function InquiryDashboard() {
  return (
    <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)]">
      <div className="relative overflow-hidden bg-white p-10 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-primary-500 text-white rounded-2xl shadow-lg shadow-primary-100">
                <TbSearch size={28} />
              </div>
              <div>
                <PageTitle className="text-3xl font-semibold text-gray-800 tracking-tight">รวมเมนูแบบสอบถาม</PageTitle>
                <p className="text-gray-500 font-medium mt-1">
                  เลือกหมวดแบบสอบถามที่ต้องการเพื่อเข้าไปดูรายการย่อยของแต่ละงานในรูปแบบเดียวกับหน้ารายงานระบบสต็อกสินค้า
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {inquiryCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => document.getElementById(cat.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 hover:bg-primary-500 hover:text-white text-gray-600 rounded-2xl text-[13px] font-bold border border-gray-100 transition-all shadow-sm hover:shadow-lg hover:shadow-primary-200"
              >
                <cat.icon size={18} />
                {cat.categoryLabel.replace('หมวด', '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-12 pb-10">
        {inquiryCategories.map((category) => {
          const CategoryIcon = category.icon;
          const sectionTagClassName = `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.softText}`;
          const sectionIconClassName = `p-3 rounded-2xl shadow-sm border ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.iconText}`;

          return (
            <section key={category.id} id={category.id} className={`scroll-mt-28 space-y-6 rounded-[32px] border bg-white p-6 shadow-sm md:p-8 ${category.tone.softBorder}`}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={sectionIconClassName}>
                    <CategoryIcon size={24} />
                  </div>
                  <div>
                    <div className={sectionTagClassName}>{category.categoryLabel}</div>
                    <SectionTitle className="text-[18px] font-bold text-gray-800 tracking-tight">{category.title}</SectionTitle>
                    <p className="text-sm font-medium text-gray-500 mt-1">{category.subtitle}</p>
                  </div>
                </div>

                <div className="text-sm text-gray-500 max-w-3xl lg:text-right">{category.description}</div>
              </div>

              <div className="flex items-center gap-4">
                <div className={sectionTagClassName}>
                  <TbClockHour4 size={14} />
                  {category.items.length} รายการย่อย
                </div>
                <div className="h-px flex-1 bg-gray-200"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {category.items.map((item) => {
                  const ItemIcon = item.icon;
                  const cardClassName = `group bg-white p-8 rounded-3xl border shadow-sm transition-all duration-300 active:scale-[0.98] flex flex-col items-start gap-5 relative overflow-hidden ${category.tone.softBorder} ${item.path ? `hover:shadow-xl ${category.tone.cardGlow}` : 'opacity-95'}`;
                  const content = (
                    <>
                      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2 transition-colors ${category.tone.iconBg}`} />

                      <div className={`p-4 rounded-2xl transition-all duration-300 ${category.tone.iconBg} ${category.tone.iconText} group-hover:text-white group-hover:shadow-lg group-hover:rotate-6`}>
                        <ItemIcon size={28} />
                      </div>

                      <div className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.softText}`}>
                        {category.categoryLabel}
                      </div>

                      <div className="relative z-10 w-full">
                        <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-1.5 transition-colors group-hover:text-accent-700">
                          {item.title}
                        </SectionTitle>
                        <p className="text-sm font-medium text-gray-500 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-auto w-full pt-4 border-t border-gray-50 flex items-center justify-between text-[11px] font-bold text-gray-400 group-hover:text-accent-600 transition-colors uppercase tracking-[0.1em]">
                        <span>{item.path ? 'เปิดหน้าสอบถาม' : 'อยู่ระหว่างเตรียมเมนู'}</span>
                        <TbArrowsTransferDown className={`transition-all -rotate-90 ${item.path ? 'opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0' : 'opacity-40 translate-x-0'}`} />
                      </div>
                    </>
                  );

                  if (item.path) {
                    return (
                      <Link key={`${category.id}-${item.title}`} to={item.path} className={cardClassName}>
                        {content}
                      </Link>
                    );
                  }

                  return (
                    <div key={`${category.id}-${item.title}`} className={cardClassName}>
                      {content}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default InquiryDashboard;