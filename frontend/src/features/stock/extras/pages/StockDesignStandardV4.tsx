import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Alert } from '@/utils/sweetalert';
import { PageHeader } from '../../components';
import {
  TbPalette, TbTypography, TbHandClick, TbAlertCircle, TbTags, TbTable,
  TbGridDots, TbIcons, TbInputSearch, TbChevronLeft, TbChevronRight, TbChevronUp,
  TbTruckDelivery, TbTruckReturn, TbFileDescription, TbUserCircle, TbCircleCheckFilled,
  TbCurrencyBaht, TbArrowsTransferDown, TbReceiptTax, TbCalendarSearch,
  TbEdit, TbFileText, TbBox, TbHistory, TbTrash, TbReceipt, TbArrowsLeftRight, TbFolder
} from 'react-icons/tb';
import { FaFloppyDisk, FaArrowLeft, FaPlus, FaXmark, FaListUl, FaMagnifyingGlass } from 'react-icons/fa6';

/* ── Sunshine V4 Design Tokens ── */
const V4 = {
  orange: '#f97316',
  orangeHover: '#ea580c',
  black: '#1a1a1a',
  darkGray: '#404040',
  gray: '#9ca3af',
  lightGray: '#f3f4f6',
  white: '#ffffff',
};

const SectionTitle = ({ icon: Icon, title, sub }: { icon: any; title: string; sub: string }) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="p-3 bg-orange-50 rounded-xl text-orange-500 border border-orange-100"><Icon size={24} /></div>
    <div>
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      <p className="text-sm text-gray-400 mt-0.5">{sub}</p>
    </div>
  </div>
);

const CodeBlock = ({ text }: { text: string }) => (
  <code className="block mt-2 text-[10px] text-orange-600 bg-orange-50/50 p-2 rounded-lg border border-orange-100 break-words">{text}</code>
);

const QuickActionCard = ({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) => (
  <button className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-5 py-5 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm">
    <div className="flex items-center gap-3 mb-3">
      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
        <Icon size={18} />
      </div>
      <p className="font-semibold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">{title}</p>
    </div>
    <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">{desc}</p>
  </button>
);

const LookupModalMockup = ({ onClose }: { onClose?: () => void }) => {
  const [searchBy, setSearchBy] = useState('name');
  const [searchTerm, setSearchTerm] = useState('');

  const data = [
    { id: 1, name: 'Sport Black', model: 'CB150R', brand: 'Honda', desc: 'แบบสปอร์ตสีดำ เน้นความแข็งแรง', limit: 10 },
    { id: 2, name: 'Premium', model: 'NMAX', brand: 'Yamaha', desc: 'แบบพรีเมียมหรูหรา', limit: 5 },
    { id: 3, name: 'Racing Green', model: 'Ninja 300', brand: 'Kawasaki', desc: 'แบบสปอร์ตสีเขียวแข่ง', limit: 8 },
    { id: 4, name: 'Blue Edition', model: 'GSX-R150', brand: 'Suzuki', desc: 'แบบสปอร์ตสีฟ้า', limit: 12 },
    { id: 5, name: 'Red Devil', model: 'Monster', brand: 'Ducati', desc: 'แบบเน็กเก็ตสีแดง', limit: 6 },
  ];

  const filteredData = data.filter(item => {
    const val = searchBy === 'name' ? item.name : item.model;
    return val.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className={`rounded-2xl overflow-hidden shadow-2xl bg-white ${onClose ? 'w-[1000px] max-w-[95vw]' : 'scale-[0.85] origin-top-left -mr-[15%] border border-gray-200'}`}>
      {/* Header */}
      <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-orange-500">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-gray-900 rounded-lg border border-gray-800">
            <TbFolder className="text-orange-500" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">ค้นหาแบบ</h3>
            <p className="text-xs font-medium text-gray-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</p>
          </div>
        </div>
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-900 rounded-xl transition-all"><FaXmark size={20} /></button>
      </div>

      {/* Search Bar */}
      <div className="p-6 bg-orange-50/20 border-b border-orange-100 flex items-center gap-4">
        <span className="text-sm font-bold text-gray-700 whitespace-nowrap">ค้นหาตาม</span>
        <select
          value={searchBy}
          onChange={(e) => { setSearchBy(e.target.value); setSearchTerm(''); }}
          className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-orange-500/20"
        >
          <option value="name">ชื่อแบบรถ</option>
          <option value="model">ชื่อรุ่น</option>
        </select>
        <div className="flex-1 relative">
          <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="พิมพ์คำค้นหา..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-orange-200 rounded-xl text-sm focus:ring-4 focus:ring-orange-500/10 outline-none"
          />
        </div>
        <button className={`px-8 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg  ${searchTerm
          ? 'bg-orange-500 text-white border-orange-500 shadow-orange-200'
          : 'bg-white border-2 border-gray-200 text-gray-500 hover:bg-orange-500 hover:border-orange-500 hover:text-white shadow-none hover:shadow-orange-200'
          }`}>
          <FaMagnifyingGlass size={18} /> ค้นหา
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
              <th className="px-6 py-4">ลำดับ</th>
              <th className={`px-6 py-4 transition-colors ${searchBy === 'name' ? 'bg-orange-100 text-orange-700' : ''}`}>ชื่อแบบรถ</th>
              <th className={`px-6 py-4 transition-colors ${searchBy === 'model' ? 'bg-orange-100 text-orange-700' : ''}`}>ชื่อรุ่น</th>
              <th className="px-6 py-4">ชื่อยี่ห้อ</th>
              <th className="px-6 py-4">รายละเอียด</th>
              <th className="px-6 py-4">LIMIT ของแถม</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredData.length > 0 ? filteredData.map((row) => (
              <tr key={row.id} className="hover:bg-orange-50/50 cursor-pointer transition-all group">
                <td className="px-6 py-4 text-sm text-gray-500 font-medium">{row.id}</td>
                <td className={`px-6 py-4 text-sm font-bold transition-colors ${searchBy === 'name' ? 'bg-orange-50/40 text-orange-600' : 'text-gray-700'} group-hover:text-orange-600`}>{row.name}</td>
                <td className={`px-6 py-4 text-sm font-bold transition-colors ${searchBy === 'model' ? 'bg-orange-50/40 text-orange-600' : 'text-gray-700'} group-hover:text-orange-600`}>{row.model}</td>
                <td className="px-6 py-4 text-sm text-gray-600 font-medium">{row.brand}</td>
                <td className="px-6 py-4 text-sm text-gray-500 font-medium">{row.desc}</td>
                <td className="px-6 py-4 text-sm text-gray-500 font-bold">{row.limit}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-400 font-medium">ไม่พบข้อมูลที่ค้นหา</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="p-6 border-t border-gray-100 flex items-center justify-between">
        <span className="text-xs text-gray-400 font-semibold">{filteredData.length} รายการ — ดับเบิลคลิกเพื่อเลือก</span>
        <div className="flex gap-2">
          <button onClick={onClose} className="px-6 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">ยกเลิก</button>
          <button className="px-10 py-2.5 bg-orange-200 text-white rounded-xl text-sm font-bold cursor-not-allowed">ตกลง</button>
        </div>
      </div>
    </div>
  );
};

const StockDesignStandardV4 = () => {
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Scroll listener for "Back to Top" button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Lookup Modal Overlay - Use React Portal to break out of all stacking contexts */}
      {isLookupOpen && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-md   " onClick={() => setIsLookupOpen(false)} />
          <div className="relative z-10  -95 ">
            <LookupModalMockup onClose={() => setIsLookupOpen(false)} />
          </div>
        </div>,
        document.body
      )}

      <div className="min-h-screen bg-gray-50/50 pb-20">
        {/* Header — McLaren-inspired: black bar + orange accent */}
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between sticky top-0 z-50 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-10 bg-orange-500 rounded-full" />
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Sunshine V4 — Design Standard</h1>
              <p className="text-sm text-gray-400 mt-0.5">Stock Module / New Theme Guideline</p>
            </div>
          </div>
          <span className="px-4 py-1.5 bg-orange-500 text-white rounded-full text-xs font-bold uppercase tracking-widest">New Standard</span>
        </div>

        <div className="p-8 max-w-[1600px] mx-auto space-y-10 pb-20">

          {/* ═══ THEME RATIO (McLaren-inspired) ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbPalette} title="Theme Ratio (สัดส่วนสีธีม)" sub="แรงบันดาลใจจาก McLaren — ขาวสะอาด ส้มเด่น ดำหนักแน่น" />
            <div className="flex h-20 rounded-xl overflow-hidden border border-gray-200 shadow-inner">
              <div className="bg-white flex items-center justify-center text-base font-bold text-gray-300" style={{ width: '70%' }}>White 70%</div>
              <div className="bg-orange-500 flex items-center justify-center text-base font-bold text-white" style={{ width: '20%' }}>Orange 20%</div>
              <div className="bg-gray-950 flex items-center justify-center text-sm font-bold text-gray-400" style={{ width: '5%' }}>5%</div>
              <div className="bg-gray-400 flex items-center justify-center text-sm font-bold text-white" style={{ width: '5%' }}>5%</div>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-6">
              <div className="text-center">
                <div className="h-20 bg-white border-2 border-gray-200 rounded-xl mb-2 flex items-center justify-center"><span className="text-3xl font-bold text-gray-200">Aa</span></div>
                <p className="text-sm font-bold text-gray-800">#FFFFFF</p><p className="text-xs text-gray-400">พื้นหลัก / Card / Content</p>
              </div>
              <div className="text-center">
                <div className="h-20 bg-orange-500 rounded-xl mb-2 flex items-center justify-center"><span className="text-3xl font-bold text-white">Aa</span></div>
                <p className="text-sm font-bold text-gray-800">#F97316</p><p className="text-xs text-gray-400">สีเน้น / ปุ่มหลัก / Accent</p>
              </div>
              <div className="text-center">
                <div className="h-20 bg-gray-950 rounded-xl mb-2 flex items-center justify-center"><span className="text-3xl font-bold text-white">Aa</span></div>
                <p className="text-sm font-bold text-gray-800">#0A0A0A</p><p className="text-xs text-gray-400">Header / หัวตาราง / Nav</p>
              </div>
              <div className="text-center">
                <div className="h-20 bg-gray-400 rounded-xl mb-2 flex items-center justify-center"><span className="text-3xl font-bold text-white">Aa</span></div>
                <p className="text-sm font-bold text-gray-800">#9CA3AF</p><p className="text-xs text-gray-400">ข้อความรอง / Subtext</p>
              </div>
            </div>
          </section>

          {/* ═══ TYPOGRAPHY — เหลือ 4 ระดับเท่านั้น ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbTypography} title="Typography (มาตรฐานตัวอักษร)" sub="ใช้ font-family: Kanit / เหลือ 4 ระดับเท่านั้น" />
            <div className="space-y-6">
              {[
                { cls: 'text-2xl font-bold text-gray-900 tracking-tight', label: 'text-2xl font-bold', desc: 'หัวข้อใหญ่หลัก (Page Title / Dashboard)' },
                { cls: 'text-xl font-semibold text-gray-900 tracking-tight', label: 'text-xl font-semibold', desc: 'หัวข้อรองลงมา (Section Title)' },
                { cls: 'text-base font-semibold text-gray-800', label: 'text-base font-semibold', desc: 'ข้อความทั่วไป (Label / Card / ปุ่ม)' },
                { cls: 'text-sm font-semibold text-gray-700', label: 'text-sm font-semibold', desc: 'ข้อความเฉพาะในตาราง (Table Cell / Subtext)' },
              ].map((t, i) => (
                <div key={i} className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <p className={t.cls}>{t.desc}</p>
                  <span className="text-xs font-mono text-orange-500 bg-orange-50 px-3 py-1.5 rounded-lg shrink-0 ml-6 border border-orange-100">{t.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* ═══ ICONS CATALOG ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbIcons} title="Icons Catalog (ไอคอนที่ใช้ในระบบ)" sub="รายการไอคอนที่ถูกเรียกใช้งาน พร้อมหมวดหมู่" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* react-icons/fa6 */}
              <div>
                <h3 className="text-sm font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">react-icons/fa6 (FontAwesome 6)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { icon: FaFloppyDisk, label: 'FaFloppyDisk', desc: 'ปุ่มบันทึก' },
                    { icon: FaArrowLeft, label: 'FaArrowLeft', desc: 'ปุ่มกลับ' },
                    { icon: FaPlus, label: 'FaPlus', desc: 'ปุ่มเพิ่ม' },
                    { icon: FaXmark, label: 'FaXmark', desc: 'ยกเลิกตัวกรอง' },
                    { icon: FaListUl, label: 'FaListUl', desc: 'หัวตารางประวัติ' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-lg text-gray-600 border border-gray-100">
                        <item.icon size={16} />
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[13px] font-semibold text-gray-700">{item.label}</span>
                        <span className="text-[11px] text-gray-400">({item.desc})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* react-icons/tb */}
              <div>
                <h3 className="text-sm font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">react-icons/tb (Tabler Icons)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  {[
                    { icon: TbTruckDelivery, label: 'TbTruckDelivery', desc: 'Receive' },
                    { icon: TbCurrencyBaht, label: 'TbCurrencyBaht', desc: 'Cost' },
                    { icon: TbTruckReturn, label: 'TbTruckReturn', desc: 'Recall' },
                    { icon: TbArrowsTransferDown, label: 'TbArrowsTransferDown', desc: 'Transfer' },
                    { icon: TbFileDescription, label: 'TbFileDescription', desc: 'Tab รถ' },
                    { icon: TbReceiptTax, label: 'TbReceiptTax', desc: 'ภาษี' },
                    { icon: TbUserCircle, label: 'TbUserCircle', desc: 'ผู้บันทึก' },
                    { icon: TbCalendarSearch, label: 'TbCalendarSearch', desc: 'วันที่' },
                    { icon: TbCircleCheckFilled, label: 'TbCircleCheckFilled', desc: 'เลือก' },
                    { icon: FaMagnifyingGlass, label: 'FaMagnifyingGlass', desc: 'Inquiry' },
                    { icon: TbFolder, label: 'TbFolder', desc: 'lookup' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 flex items-center justify-center bg-blue-50/50 rounded-lg text-blue-600 border border-blue-100">
                        <item.icon size={18} />
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[13px] font-semibold text-gray-700">{item.label}</span>
                        <span className="text-[11px] text-gray-400">({item.desc})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-orange-50/30 rounded-xl border border-dashed border-orange-200">
              <p className="text-xs text-orange-600 text-center font-medium italic">
                "ไอคอนทั้งหมดในระบบจะถูกคุมโทนให้เป็นสีเทาเป็นค่าเริ่มต้น และจะเปลี่ยนสีตามบริบทของ Card หรือปุ่มที่ใช้งาน"
              </p>
            </div>
          </section>

          {/* ═══ QUICK ACTIONS ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbGridDots} title="Quick Actions (ทางลัด V4)" sub="ใช้โทนสีส้ม (Orange V4) คุมโทนทั้งชุด" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <QuickActionCard icon={TbTruckDelivery} title="รับรถเข้าสต็อก" desc="บันทึกรายการรถใหม่เข้าสาขา" />
              <QuickActionCard icon={TbArrowsLeftRight} title="โอนรถไปสาขา" desc="จัดการย้ายสต็อกระหว่างสาขา" />
              <QuickActionCard icon={TbReceipt} title="บันทึกต้นทุนรถ" desc="ลงรายละเอียดราคาทุนและค่าจ้าง" />
              <QuickActionCard icon={TbHistory} title="คืนรถ HQ" desc="ทำรายการส่งรถกลับสำนักงานใหญ่" />
            </div>
            <CodeBlock text="border-2 border-orange-100 bg-white hover:border-orange-500 hover:shadow-xl p-6 rounded-2xl" />
          </section>

          {/* ═══ BUTTONS ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbHandClick} title="Buttons (มาตรฐานปุ่ม V4)" sub="ทุกปุ่มคุมโทนส้ม-ขาว-ดำ / ปุ่ม Danger ใช้แดงได้" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 mb-3">Primary (บันทึก / Action หลัก)</p>
                <button className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all  shadow-lg shadow-orange-200/50">
                  <FaFloppyDisk className="w-4 h-4" /> บันทึกข้อมูล
                </button>
                <CodeBlock text="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-200/50" />
              </div>
              {/* Secondary */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 mb-3">Secondary (เริ่มใหม่ / สอบถาม)</p>
                <div className="flex gap-3">
                  <button className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all ">
                    <FaPlus size={12} /> เริ่มรายการใหม่
                  </button>
                  <button className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all ">
                    <FaMagnifyingGlass size={16} /> สอบถาม
                  </button>
                </div>
                <CodeBlock text="border-2 border-orange-200 rounded-xl bg-orange-50 text-sm font-bold text-orange-600" />
              </div>
              {/* Danger */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 mb-3">Danger (ยกเลิก / ลบ)</p>
                <button className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold transition-all ">
                  ยกเลิกรายการ
                </button>
                <CodeBlock text="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold" />
              </div>
              {/* Ghost / Back */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 mb-3">Ghost (ออก / กลับ)</p>
                <div className="flex gap-3">
                  <button className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-all "><FaArrowLeft size={16} /></button>
                  <button className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all ">ออก</button>
                </div>
                <CodeBlock text="border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600" />
              </div>
            </div>
          </section>

          {/* ═══ FORM COMPONENTS ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbInputSearch} title="Forms (คอมโพเนนต์ฟอร์ม)" sub="Input / Select / Focus state สีส้ม" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">รหัสรถ / รหัสสินค้า</label>
                  <input type="text" placeholder="ระบุรหัสสินค้า..." className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">คลังสินค้า</label>
                  <select className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all">
                    <option>เลือกคลังสินค้า...</option>
                    <option>คลังกลาง</option>
                    <option>คลังสาขา A</option>
                  </select>
                </div>
              </div>
              <div className="p-6 bg-orange-50/30 rounded-2xl border border-orange-100 border-dashed flex flex-col justify-center">
                <p className="text-sm font-bold text-orange-600 mb-2">Focus State Guideline:</p>
                <ul className="text-xs text-orange-500 space-y-1 font-medium list-disc pl-4">
                  <li>Border เปลี่ยนจาก gray-200 เป็น <span className="font-bold underline">orange-500</span></li>
                  <li>เพิ่ม Ring <span className="font-bold underline">ring-orange-500/20</span> เพื่อความนุ่มนวล</li>
                  <li>Transition: <span className="font-bold underline">all 0.2s</span></li>
                </ul>
              </div>
            </div>
          </section>

          {/* ═══ STATUS BADGES ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbTags} title="Status Badges (มาตรฐานป้ายสถานะ V4)" sub="ขนาดเดียว: px-3 py-1 text-xs font-bold rounded-full / สีตามความหมาย" />
            <div className="space-y-6">
              {/* Document Status */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm font-bold text-gray-700 mb-3">สถานะเอกสาร (Document Status)</p>
                <div className="flex flex-wrap gap-3">
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold border border-emerald-200">✓ อนุมัติแล้ว / สำเร็จ</span>
                  <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold border border-amber-200">◷ รอดำเนินการ</span>
                  <span className="px-3 py-1 bg-red-50 text-red-500 rounded-full text-xs font-bold border border-red-200">✕ ยกเลิก</span>
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold border border-blue-200">↗ โอนแล้ว</span>
                </div>
              </div>
              {/* Vehicle Status */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm font-bold text-gray-700 mb-3">สถานะรถ (Vehicle / Stock Status)</p>
                <div className="flex flex-wrap gap-3">
                  <span className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold shadow-sm">รถใหม่</span>
                  <span className="px-2.5 py-1 bg-slate-500 text-white rounded text-[11px] font-bold shadow-sm">มือสอง</span>
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold border border-emerald-200">พร้อมขาย</span>
                  <span className="px-3 py-1 bg-cyan-50 text-cyan-600 rounded-full text-xs font-bold border border-cyan-200">ในสต็อก</span>
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold border border-indigo-200">จอง</span>
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold border border-blue-200">ขายแล้ว</span>
                  <span className="px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-bold border border-orange-200">รับเทิร์น</span>
                  <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-xs font-bold border border-purple-200">ประมูล</span>
                </div>
              </div>
              {/* Aging */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm font-bold text-gray-700 mb-3">อายุสต็อก (Stock Aging)</p>
                <div className="flex flex-wrap gap-3">
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold border border-emerald-200">45 วัน (ปกติ)</span>
                  <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold border border-amber-200">120 วัน (เตือน)</span>
                  <span className="px-3 py-1 bg-red-50 text-red-500 rounded-full text-xs font-bold border border-red-200">200 วัน (วิกฤต)</span>
                </div>
              </div>
            </div>
            <CodeBlock text="ทุก Badge ใช้: px-3 py-1 rounded-full text-xs font-bold border — เปลี่ยนเฉพาะชุดสี (bg-xxx-50 text-xxx-600 border-xxx-200)" />
          </section>

          {/* ═══ TABLE ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbTable} title="Table Style (มาตรฐานตาราง V4)" sub="หัวตารางสีส้มเข้ม / Row hover สีส้มอ่อน" />
            <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
              <div className="bg-gray-950 px-6 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-5 bg-orange-500 rounded-full" />
                  <h3 className="text-white font-bold text-sm uppercase tracking-widest">รายการสินค้า / Stock Items</h3>
                </div>
                <span className="text-white text-xs font-bold">3 รายการ</span>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-orange-100">
                    <th className="px-6 py-3">รหัส</th><th className="px-6 py-3">รายการ</th><th className="px-6 py-3">คลัง</th><th className="px-6 py-3 text-center">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  <tr className="hover:bg-orange-50/40 transition-all cursor-pointer">
                    <td className="px-6 py-3 text-sm font-bold text-orange-600">RCV-001</td>
                    <td className="px-6 py-3 text-sm text-gray-700 font-medium">Honda Wave 110i</td>
                    <td className="px-6 py-3 text-sm text-gray-500">คลังกลาง</td>
                    <td className="px-6 py-3 text-center"><span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold border border-emerald-200">พร้อมขาย</span></td>
                  </tr>
                  <tr className="hover:bg-orange-50/40 transition-all cursor-pointer">
                    <td className="px-6 py-3 text-sm font-bold text-orange-600">RCV-002</td>
                    <td className="px-6 py-3 text-sm text-gray-700 font-medium">Yamaha NMAX</td>
                    <td className="px-6 py-3 text-sm text-gray-500">คลังสาขา A</td>
                    <td className="px-6 py-3 text-center"><span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold border border-amber-200">รอดำเนินการ</span></td>
                  </tr>
                  <tr className="hover:bg-orange-50/40 transition-all cursor-pointer bg-orange-50/20">
                    <td className="px-6 py-3 text-sm font-bold text-orange-600">RCV-003</td>
                    <td className="px-6 py-3 text-sm text-gray-700 font-medium">Kawasaki Z400</td>
                    <td className="px-6 py-3 text-sm text-gray-500">คลังกลาง</td>
                    <td className="px-6 py-3 text-center"><span className="px-3 py-1 bg-red-50 text-red-500 rounded-full text-xs font-bold border border-red-200">ยกเลิก</span></td>
                  </tr>
                </tbody>
              </table>
              <div className="bg-white px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                  <span>แสดง</span>
                  <select className="px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white transition-all">
                    <option>10</option>
                    <option>20</option>
                    <option>50</option>
                  </select>
                  <span>รายการ</span>
                  <span className="ml-4 text-gray-400">แสดง 1-3 จาก 3 รายการ</span>
                </div>

                <div className="flex items-center gap-1">
                  <button className="p-2 text-gray-300 hover:text-orange-500 transition-all "><TbChevronLeft size={20} /></button>
                  <button className="w-9 h-9 bg-orange-500 text-white rounded-xl font-bold shadow-lg shadow-orange-200 flex items-center justify-center transition-all hover:bg-orange-600">1</button>
                  <button className="p-2 text-gray-300 hover:text-orange-500 transition-all "><TbChevronRight size={20} /></button>
                </div>
              </div>
              <CodeBlock text="Header: bg-gray-950 / Row Hover: hover:bg-orange-50/40 / Active Page: bg-orange-500 rounded-xl" />
            </div>
          </section>

          {/* ═══ LOOKUP & MODALS ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbFolder} title="Lookup & Modals (ระบบค้นหาข้อมูล)" sub="หัวป๊อปอัพสีดำ เส้นส้ม / ตารางค้นหาใช้มาตรฐานเดียวกับหน้าหลัก" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Lookup Input Field */}
              <div className="space-y-4">
                <p className="text-sm font-bold text-gray-700">Lookup Input Field (แบบต่อกัน)</p>
                <div className="relative group">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block px-1">เลือกแบบ / Type Selection</label>
                  <div className="flex">
                    <input onClick={() => setIsLookupOpen(true)} readOnly placeholder="เลือกแบบ..." className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-l-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all cursor-pointer" />
                    <button onClick={() => setIsLookupOpen(true)} className="px-5 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all  flex items-center justify-center border border-orange-500">
                      <TbFolder size={20} />
                    </button>
                  </div>
                </div>
                <CodeBlock text="Input: rounded-l-xl / Button: bg-orange-500 rounded-r-xl border-orange-500" />

                <div className="pt-4 border-t border-gray-100 mt-6">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Modal Implementation Reference</p>
                  <div className="space-y-3">
                    <div>
                      <p className="text-[11px] font-bold text-gray-600 mb-1">1. Modal Header (McLaren Style)</p>
                      <CodeBlock text="Header: bg-gray-950 border-b-2 border-orange-500 / Title: text-white font-bold" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-gray-600 mb-1">2. Search Selection Highlight</p>
                      <CodeBlock text="Active Column Header: bg-orange-100 text-orange-700 / Active Cells: bg-orange-50/40 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-gray-600 mb-1">3. Interaction</p>
                      <CodeBlock text="Row Hover: hover:bg-orange-50/50 / Selection: Double click to select" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Mockup */}
              <div className="space-y-4">
                <p className="text-sm font-bold text-gray-700">Lookup Modal Style (Interactive)</p>
                <LookupModalMockup />
                <div className="mt-4">
                  <CodeBlock text="Search Focus: ring-orange-500/10 / Active Column: bg-orange-100 text-orange-700" />
                </div>
              </div>
            </div>
          </section>

          {/* ═══ SWEETALERT ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbAlertCircle} title="SweetAlert V4 (การแจ้งเตือน)" sub="สี confirmButton เปลี่ยนเป็นส้มเป็นหลัก" />
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <button onClick={() => Alert.success('บันทึกสำเร็จ', 'ข้อมูลถูกจัดเก็บแล้ว')} className="py-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl font-bold text-sm hover:bg-emerald-100 transition-colors">Success</button>
              <button onClick={() => Alert.error('ผิดพลาด', 'ไม่สามารถบันทึกได้')} className="py-3 bg-red-50 border border-red-200 text-red-500 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors">Error</button>
              <button onClick={() => Alert.warning('แจ้งเตือน', 'ตรวจสอบข้อมูลอีกครั้ง')} className="py-3 bg-amber-50 border border-amber-200 text-amber-600 rounded-xl font-bold text-sm hover:bg-amber-100 transition-colors">Warning</button>
              <button onClick={() => Alert.info('ข้อมูล', 'ระบบรีเซ็ตทุก 24.00 น.')} className="py-3 bg-blue-50 border border-blue-200 text-blue-600 rounded-xl font-bold text-sm hover:bg-blue-100 transition-colors">Info</button>
              <button onClick={() => Alert.confirm('ยืนยัน?', 'ต้องการลบใช่หรือไม่').then(r => { if (r.isConfirmed) Alert.success('ลบแล้ว'); })} className="py-3 bg-orange-50 border border-orange-200 text-orange-600 rounded-xl font-bold text-sm hover:bg-orange-100 transition-colors">Confirm</button>
            </div>
            <div className="mt-4 p-4 bg-gray-900 rounded-xl">
              <pre className="text-orange-400 text-xs overflow-x-auto">{`// V4 SweetAlert Colors (ควรอัปเดตใน sweetalert.ts)
const COLORS = {
  primary: '#f97316',  // orange-500
  success: '#10b981',  // emerald-500
  error:   '#ef4444',  // red-500
  warning: '#f59e0b',  // amber-500
  info:    '#3b82f6',  // blue-500
};`}</pre>
            </div>
          </section>

          {/* ═══ EXTRA COMPONENTS (V4 Implementation) ═══ */}
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <SectionTitle icon={TbGridDots} title="Extra Components (ส่วนประกอบเพิ่มเติม)" sub="ตัวอย่างสถานะว่าง, การโหลดข้อมูล และระบบ Tab มาตรฐาน V4" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Empty State & Loading */}
              <div className="space-y-10">
                {/* Empty State */}
                <div className="space-y-4">
                  <p className="text-sm font-bold text-gray-700">1. Empty State (เมื่อไม่มีข้อมูล)</p>
                  <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl p-10 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4 border-4 border-white shadow-sm">
                      <TbBox className="text-gray-300" size={40} />
                    </div>
                    <h4 className="text-base font-bold text-gray-900 mb-1">ไม่พบข้อมูลในรายการ</h4>
                    <p className="text-sm text-gray-400 max-w-[240px] mb-6">ขณะนี้ยังไม่มีข้อมูลการรับรถเข้าสต็อก กรุณาเพิ่มรายการใหม่เพื่อเริ่มต้น</p>
                    <button className="px-6 py-2 bg-white border-2 border-orange-200 text-orange-600 rounded-xl text-sm font-bold hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all  flex items-center gap-2">
                      <FaPlus size={12} /> เพิ่มรายการใหม่
                    </button>
                  </div>
                  <CodeBlock text="Icon: TbBox (gray-300) / Border: dashed gray-200 / BG: gray-50" />
                </div>

                {/* Loading Skeleton */}
                <div className="space-y-4">
                  <p className="text-sm font-bold text-gray-700">2. Loading Skeleton (สถานะโหลดข้อมูล)</p>
                  <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-xl animate-pulse" />
                      <div className="space-y-2 flex-1">
                        <div className="h-4 bg-gray-100 rounded-md w-1/3 animate-pulse" />
                        <div className="h-3 bg-gray-50 rounded-md w-1/2 animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-3 pt-4">
                      <div className="h-10 bg-gray-50 rounded-xl w-full animate-pulse" />
                      <div className="h-10 bg-gray-50 rounded-xl w-full animate-pulse" />
                      <div className="h-10 bg-gray-50 rounded-xl w-full animate-pulse" />
                    </div>
                  </div>
                  <CodeBlock text="Classes: bg-gray-100/50 animate-pulse rounded-xl" />
                </div>

                {/* Back to Top */}
                <div className="space-y-4">
                  <p className="text-sm font-bold text-gray-700">3. Back to Top Button (ปุ่มนำทางขึ้นด้านบน)</p>
                  <div className="flex items-center gap-6 p-6 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="w-12 h-12 bg-orange-500 text-white rounded-xl shadow-lg flex items-center justify-center">
                      <TbChevronUp size={24} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[13px] font-bold text-gray-700 mb-1">Scroll to Top Logic</p>
                      <p className="text-[11px] text-gray-400">แสดงเมื่อ Scroll เกิน 400px / ใช้ smooth behavior</p>
                      <CodeBlock text="fixed bottom-8 right-8 bg-orange-500 rounded-2xl  transition-all" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs System */}
              <div className="space-y-8">
                <p className="text-sm font-bold text-gray-700">4. V4 Tabs System (ระบบแท็บ)</p>
                
                {/* Visual Tab Mockup */}
                <div className="bg-white border border-gray-100 rounded-2xl p-2 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-gray-100 px-4">
                    <button className="px-6 py-4 text-sm font-bold text-orange-600 border-b-2 border-orange-500 relative -mb-[2px] transition-all">
                      ข้อมูลรถยนต์
                    </button>
                    <button className="px-6 py-4 text-sm font-semibold text-gray-400 hover:text-gray-600 border-b-2 border-transparent transition-all">
                      ประวัติการโอน
                    </button>
                    <button className="px-6 py-4 text-sm font-semibold text-gray-400 hover:text-gray-600 border-b-2 border-transparent transition-all">
                      เอกสารแนบ
                      <span className="ml-2 px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-[10px]">3</span>
                    </button>
                  </div>
                  <div className="p-8">
                    <div className="h-32 bg-gray-50/50 border border-dashed border-gray-200 rounded-xl flex items-center justify-center">
                      <p className="text-sm text-gray-400 font-medium italic">Content Area for Active Tab</p>
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50/40 border border-orange-100 rounded-2xl p-6">
                  <p className="text-sm font-bold text-orange-600 mb-3">Tab Rules:</p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2 text-xs text-orange-700 font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1" />
                      Active: text-orange-600 / border-b-2 border-orange-500 / font-bold
                    </li>
                    <li className="flex items-start gap-2 text-xs text-orange-700 font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1" />
                      Inactive: text-gray-400 / font-semibold / hover:text-gray-600
                    </li>
                    <li className="flex items-start gap-2 text-xs text-orange-700 font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1" />
                      Badge: bg-gray-100 text-gray-500 rounded text-[10px]
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

        </div>
      </div>

      {/* ═══ NAVIGATION BUTTONS ═══ */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-14 h-14 bg-orange-500 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:bg-orange-600 transition-all   z-[90] group overflow-hidden"
          title="Back to Top"
        >
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform " />
          <TbChevronUp size={28} className="relative z-10" />
        </button>
      )}
    </>
  );
};

export default StockDesignStandardV4;
