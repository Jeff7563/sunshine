import {
  TbArrowsTransferDown,
  TbCalendar,
  TbChartBar,
  TbCurrencyBaht,
  TbDiscount,
  TbFileInvoice,
  TbHistory,
  TbShoppingCart,
  TbTableExport,
  TbTrendingUp,
  TbUsers,
  TbReceipt,
  TbBookmarkPlus,
  TbBookmarkMinus,
  TbBookmarkOff,
  TbBookmark,
  TbKeyOff,
  TbMoneybag,
  TbHeartHandshake,
  TbUsersGroup,
  TbUserCheck,
  TbPasswordUser,
  TbBuildingBank,
  TbFilePencil,
  TbActivity,
  TbGift,
  TbFileCheck,
  TbOutbound,
} from 'react-icons/tb';
import { Link } from 'react-router-dom';
import { ScrollToTop } from '../../../stock/components';

const reportCategories = [
  {
    title: 'รายงานการจอง',
    items: [
      {
        title: 'รายงานการรับจองรถ',
        description: 'ตรวจสอบการจองโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkPlus,
        color: 'blue',
        path: '#',
      },
      {
        title: 'รายงานการจองรถจองไม่ระบุตัวถัง',
        description: 'ตรวจสอบรถจองแบบไม่ระบุตัวถังโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkMinus,
        color: 'emerald',
        path: '#',
      },
      {
        title: 'รายงานการรถจองยังไม่ได้ขาย',
        description: 'ตรวจสอบรถจองที่ยังไม่ได้ขายโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmarkOff,
        color: 'amber',
        path: '#',
      },
      {
        title: 'รายงานการขายรถจอง',
        description: 'ส่งออกข้อมูลการขายรถจองโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbBookmark,
        color: 'slate',
        path: '#',
      },
    ],
  },
    {
    title: 'รายงานการขาย (ตรวจสอบ)',
    items: [
      {
        title: 'รายงานขายสด สินเชื่อ',
        description: 'ตรวจสอบข้อมูลการขายสดและสินเชื่อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbCurrencyBaht,
        color: 'blue',
        path: '#',
      },
      {
        title: 'รายงานการขายผ่อน เช่าซื้อ',
        description: 'ตรวจสอบข้อมูลการขายผ่อนและเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbKeyOff,
        color: 'emerald',
        path: '#',
      },
      {
        title: 'รายงานการส่งไฟแนนซ์',
        description: 'ตรวจสอบข้อมูลการส่งไฟแนนซ์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbMoneybag,
        color: 'amber',
        path: '#',
      },
      {
        title: 'รายงานการขายส่งเย่นต์',
        description: 'ตรวจสอบข้อมูลการขายส่งเย่นต์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbHeartHandshake,
        color: 'slate',
        path: '#',
      },
       {
        title: 'รายงานผู้ค้ำประกันเช่าซื้อ',
        description: 'ตรวจสอบข้อมูลผู้ค้ำประกันเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbUsersGroup,
        color: 'slate',
        path: '#',
      },
    ],
  },
   {
    title: 'รายงานการขาย (บัญชี)',
    items: [
      {
        title: 'รายงานขายสด สินเชื่อ',
        description: 'ส่งออกข้อมูลการขายสดและสินเชื่อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbCurrencyBaht,
        color: 'blue',
        path: '#',
      },
      {
        title: 'รายงานการขายผ่อน เช่าซื้อ',
        description: 'ส่งออกข้อมูลการขายผ่อนและเช่าซื้อโดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbKeyOff,
        color: 'emerald',
        path: '#',
      },
      {
        title: 'รายงานการส่งไฟแนนซ์',
        description: 'ส่งออกข้อมูลการส่งไฟแนนซ์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbMoneybag,
        color: 'amber',
        path: '#',
      },
      {
        title: 'รายงานการขายส่งเย่นต์',
        description: 'ส่งออกข้อมูลการขายส่งเย่นต์โดยเลือกช่วงเวลา สาขา ประเภทสินค้า และอื่นๆ',
        icon: TbHeartHandshake,
        color: 'slate',
        path: '#',
      },
    ],
  },
  
  {
    title: 'รายงานลูกค้าเช่นประวัติ การเปลี่ยนรหัสลูกค้า',
    items: [
      {
        title: 'รายงานประวัติลูกค้า',
        description: 'ตรวจสอบรายละเอียดประวัติลูกค้าใหม่และเก่า',
        icon: TbUsers,
        color: 'violet',
        path: '#',
      },
      {
        title: 'รายงานการเปลี่ยนรหัสลูกค้า',
        description: 'ส่งออกรายงานประวัติการเปลี่ยนรหัสลูกค้าโดยกรอกเลขที่สัญญา และเลือกช่วงเวลา',
        icon: TbPasswordUser,
        color: 'rose',
        path: '#',
      },
    ],
  },
  {
    title: 'รายงานสรุปสัญญาและสรุปรายได้ประจำเดือน',
    items: [
      {
        title: 'รายงานสรุปสัญญานำส่งธนาคาร',
        description: 'สรุปข้อมูลสัญญาที่ต้องนำส่งธนาคารโดยเลือกช่วงเวลา สาขา ลูกหนี้ ณ วันที่ และอื่นๆ',
        icon: TbBuildingBank,
        color: 'emerald',
        path: '#',
      },
      {
        title: 'รายงานสรุปรายได้ประจำเดือนรายสัญญา',
        description: 'สรุปรายได้ประจำเดือนแยกรายสัญญาโดยเลือกช่วงเวลา ต้นสัญญา ปลายสัญญา และอื่นๆ ',
        icon: TbFilePencil,
        color: 'indigo',
        path: '#',
      },
    ],
  },
   {
    title: 'รายงานอื่น ๆ',
    items: [
      {
        title: 'รายงานสถานะสัญญาเช่าซื้อ',
        description: 'ตรวจสอบสถานะสัญญาเช่าซื้อโดยเลือกช่วงเวลา สาขา กลุ่มสินค้า กลุ่มลูกค้า วันที่ และอื่นๆ',
        icon: TbActivity,
        color: 'emerald',
        path: '#',
      },
      {
        title: 'รายงานเบิกอุปกรณ์และของแถม',
        description: 'ตรวจสอบการเบิกอุปกรณ์และของแถมโดยเลือกช่วงเวลา รหัสลูกค้า ประเภทของแถม และอื่นๆ',
        icon: TbGift,
        color: 'indigo',
        path: '#',
      },
       {
        title: 'รายงานอนุมัติสินเชื่อ',
        description: 'ตรวจสอบการอนุมัติสินเชื่อโดยเลือกช่วงเวลา สาขา เงื่อนไข และอื่นๆ',
        icon: TbFileCheck,
        color: 'emerald',
        path: '#',
      },
       {
        title: 'รายงานสัญญาที่ย้ายออกจากระบบ',
        description: 'ตรวจสอบสัญญาที่ย้ายออกจากระบบโดยเลือกช่วงเวลา สาขา เงื่อนไข และอื่นๆ',
        icon: TbOutbound,
        color: 'slate',
        path: '#',
      },
    ],
  },
];

const SalesReportHubPage = () => {
  return (
    <>
      <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)]">
        {/* Header Section */}
        <div className="relative overflow-hidden bg-white p-10 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-100">
                <TbChartBar size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-semibold text-gray-800 tracking-tight">
                  รายงานระบบการขาย
                </h1>
                <p className="text-gray-500 font-medium mt-1">
                  เลือกดูรายงานที่ต้องการ เพื่อวิเคราะห์ข้อมูลและติดตามผลการดำเนินงานของระบบการขาย
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Reports Categories */}
        <div className="space-y-12 pb-10">
          {reportCategories.map((category) => (
            <div key={category.title} className="space-y-6">
              <div className="flex items-center gap-4">
                <h2 className="text-[18px] font-bold text-gray-800 tracking-tight">
                  {category.title}
                </h2>
                <div className="h-px flex-1 bg-gray-200"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {category.items.map((report) => {
                  const Icon = report.icon;
                  const colorClasses: Record<string, string> = {
                    blue: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600',
                    emerald: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600',
                    amber: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600',
                    slate: 'bg-slate-50 text-slate-600 group-hover:bg-slate-600',
                    violet: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600',
                    rose: 'bg-rose-50 text-rose-600 group-hover:bg-rose-600',
                    teal: 'bg-teal-50 text-teal-600 group-hover:bg-teal-600',
                    indigo: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600',
                    cyan: 'bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600',
                  };

                  return (
                    <Link
                      key={report.path}
                      to={report.path}
                      className="group bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/60 transition-all duration-300 active:scale-[0.98] flex flex-col items-start gap-5 relative overflow-hidden"
                    >
                      {/* Box effect */}
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 group-hover:bg-white rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2 transition-colors" />

                      <div
                        className={`p-4 rounded-2xl transition-all duration-300 group-hover:text-white group-hover:shadow-lg group-hover:rotate-6 ${colorClasses[report.color]}`}
                      >
                        <Icon size={28} />
                      </div>

                      <div className="relative z-10 w-full">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1.5 transition-colors group-hover:text-blue-700">
                          {report.title}
                        </h3>
                        <p className="text-sm font-medium text-gray-500 leading-relaxed">
                          {report.description}
                        </p>
                      </div>

                      <div className="mt-auto w-full pt-4 border-t border-gray-50 flex items-center justify-between text-[11px] font-bold text-gray-400 group-hover:text-blue-600 transition-colors uppercase tracking-[0.1em]">
                        <span>เรียกดูรายงาน</span>
                        <TbArrowsTransferDown className="opacity-0 group-hover:opacity-100 -rotate-90 transition-all translate-x-4 group-hover:translate-x-0" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <ScrollToTop />
    </>
  );
};

export { SalesReportHubPage as SalesReport };
export default SalesReportHubPage;