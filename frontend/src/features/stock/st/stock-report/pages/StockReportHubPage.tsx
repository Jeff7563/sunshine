import { 
  TbBuildingWarehouse, 
  TbArrowsTransferDown, 
  TbArrowBackUp, 
  TbMapPin, 
  TbCurrencyBaht, 
  TbHistory, 
  TbTableExport, 
  TbChartBar,
  TbSearch,
  TbClockHour4,
  TbClipboardText
} from 'react-icons/tb';
import { Link } from 'react-router-dom';
import { ScrollToTop  } from '@/components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

type ReportItem = {
  title: string;
  description: string;
  icon: React.ElementType;
  path: string;
};

type ReportCategory = {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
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

const orangeUKHTone = {
  softBg: 'bg-primary-50',
  softBorder: 'border-primary-200',
  softText: 'text-primary-700',
  iconBg: 'bg-primary-100',
  iconText: 'text-primary-600',
  cardGlow: 'hover:shadow-primary-200/70',
};

const reportCategories: ReportCategory[] = [
  {
    id: 'receive',
    categoryLabel: 'หมวดการรับสินค้า',
    title: 'รายงานระบบรับสินค้า',
    subtitle: 'ประวัติการรับเข้าและตรวจสอบต้นทุน',
    description: 'รวมรายงานที่เกี่ยวกับการรับสินค้าเข้าสต็อก ทั้งในรูปแบบสรุปรายวัน รายงานต้นทุน และการส่งออกข้อมูลสำหรับงานบัญชี',
    icon: TbBuildingWarehouse,
    tone: orangeUKHTone,
    items: [
      {
        title: 'รายงานสรุปการรับสินค้า',
        description: 'ประวัติการรับสินค้าเข้าสต็อกและตรวจสอบยอดรับรวม',
        icon: TbBuildingWarehouse,
        path: '/stock/report/receive-summary',
      },
      {
        title: 'รายงานรับสินค้า (ราคาทุน)',
        description: 'ตรวจสอบต้นทุนรวมและราคาแยกตามใบกำกับภาษี',
        icon: TbCurrencyBaht,
        path: '/stock/report/receive-cost',
      },
      {
        title: 'รายงานการรับสินค้า (Excel)',
        description: 'ส่งออกข้อมูลการรับสินค้าเข้าสต็อกเป็นไฟล์ Excel',
        icon: TbTableExport,
        path: '/stock/report/receive-excel',
      },
    ]
  },
  {
    id: 'inventory',
    categoryLabel: 'หมวดสินค้าคงเหลือ',
    title: 'รายงานระบบสินค้าคงเหลือ',
    subtitle: 'ยอดสต็อกปัจจุบันและสินค้าพร้อมขาย',
    description: 'ตรวจสอบจำนวนรถคงเหลือในคลังสินค้าแต่ละแห่ง แยกตามสถานะและประเภทสินค้า เพื่อการบริหารจัดการสต็อกที่แม่นยำ',
    icon: TbChartBar,
    tone: orangeUKHTone,
    items: [
      {
        title: 'รายงานสินค้าคงเหลือ',
        description: 'ยอดคงเหลือปัจจุบันแยกตามคลังและสถานะสินค้า',
        icon: TbBuildingWarehouse,
        path: '/stock/report/inventory',
      },
      {
        title: 'รายงานสินค้าคงเหลือ (Excel)',
        description: 'ส่งออกข้อมูลยอดคงเหลือปัจจุบันแยกตามคลังเป็นไฟล์ Excel',
        icon: TbTableExport,
        path: '/stock/report/inventory-excel',
      },
    ]
  },
  {
    id: 'transfer',
    categoryLabel: 'หมวดการโอนย้าย',
    title: 'รายงานระบบการโอนย้าย',
    subtitle: 'ประวัติการโอนสินค้าและรายการระหว่างทาง',
    description: 'ติดตามการเคลื่อนย้ายสินค้าระหว่างสาขาและคลังสินค้า รวมถึงตรวจสอบสถานะรถที่อยู่ระหว่างการขนส่ง',
    icon: TbArrowsTransferDown,
    tone: orangeUKHTone,
    items: [
      {
        title: 'รายงานการโอนย้ายสินค้าออกจากสาขา',
        description: 'ตรวจสอบการโอนย้ายรถและอุปกรณ์ไปยังสาขาหรือคลังอื่น',
        icon: TbArrowBackUp,
        path: '/stock/report/receive-transfer',
      },
      {
        title: 'รายงานการโอนย้ายระหว่างคลัง',
        description: 'ประวัติการโอนสินค้าคลัง-คลังภายในหน่วยงาน',
        icon: TbArrowsTransferDown,
        path: '/stock/report/transfer-warehouse',
      },
      {
        title: 'รายงานสินค้าระหว่างทาง',
        description: 'รายการรถที่กำลังโอนย้ายและยังไม่ได้รับเข้าคลังปลายทาง',
        icon: TbMapPin,
        path: '/stock/report/in-transit',
      },
      {
        title: 'รายงานการโอนย้ายตามเลขตัวถัง',
        description: 'ตรวจสอบประวัติการโอนย้ายแยกรายคันตามเลขตัวถัง',
        icon: TbHistory,
        path: '/stock/report/transfer-chassis',
      },
      {
        title: 'รายงานโอนย้ายรถ (Excel)',
        description: 'ส่งออกข้อมูลประวัติการโอนย้ายทั้งหมดเป็นไฟล์ Excel',
        icon: TbTableExport,
        path: '/stock/report/transfer-excel',
      },
    ]
  },
  {
    id: 'audit',
    categoryLabel: 'หมวดตรวจสอบ',
    title: 'ระบบตรวจสอบและประวัติ',
    subtitle: 'ประวัติการทำรายการและล็อกการยกเลิก',
    description: 'รวบรวมข้อมูลสำหรับการตรวจสอบความถูกต้องของรายการในระบบสต็อก รวมถึงประวัติการยกเลิกเอกสารต่างๆ',
    icon: TbClipboardText,
    tone: orangeUKHTone,
    items: [
      {
        title: 'รายงานการยกเลิกเอกสารสต๊อก',
        description: 'ตรวจสอบประวัติการยกเลิกเอกสารรับเข้าและโอนย้ายทั้งหมด',
        icon: TbHistory,
        path: '/stock/report/cancel-log',
      }
    ]
  }
];

const StockReportHubPage = () => {
  return (
    <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)]">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-white p-10 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-primary-500 text-white rounded-2xl shadow-lg shadow-primary-100">
                <TbChartBar size={28} />
              </div>
              <div>
                <SectionTitle as="h1" className="text-3xl font-semibold text-gray-800 tracking-tight">ศูนย์รวมรายงานสต็อก</SectionTitle>
                <BodyText as="p" className="text-gray-500 font-medium mt-1">
                  เลือกหมวดรายงานที่ต้องการเพื่อตรวจสอบข้อมูลการเคลื่อนไหวของสินค้าแบบ Real-time
                </BodyText>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {reportCategories.map((cat) => (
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

      {/* Categories Sections */}
      <div className="space-y-12 pb-10">
        {reportCategories.map((category) => {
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
                    <SectionTitle as="h2" className="text-[18px] font-bold text-gray-800 tracking-tight">{category.title}</SectionTitle>
                    <BodyText as="p" className="text-sm font-medium text-gray-500 mt-1">{category.subtitle}</BodyText>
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
                    <Link key={item.path} to={item.path} className={cardClassName}>
                      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2 transition-colors ${category.tone.iconBg}`} />

                      <div className={`p-4 rounded-2xl transition-all duration-300 ${category.tone.iconBg} ${category.tone.iconText} group-hover:text-white group-hover:bg-primary-500 group-hover:shadow-lg group-hover:rotate-6`}>
                        <ItemIcon size={28} />
                      </div>

                      <div className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.softText}`}>
                        {category.categoryLabel}
                      </div>

                      <div className="relative z-10 w-full">
                        <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-1.5 transition-colors group-hover:text-primary-600">
                          {item.title}
                        </SectionTitle>
                        <BodyText as="p" className="text-sm font-medium text-gray-500 leading-relaxed">
                          {item.description}
                        </BodyText>
                      </div>

                      <div className="mt-auto w-full pt-4 border-t border-gray-50 flex items-center justify-between text-[11px] font-bold text-gray-400 group-hover:text-gray-800 transition-colors uppercase tracking-[0.1em]">
                        <BodyText as="span">เรียกดูรายงาน</BodyText>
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

export default StockReportHubPage;
