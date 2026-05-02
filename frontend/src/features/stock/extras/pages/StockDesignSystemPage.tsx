/**
 * หน้า "ระบบการออกแบบสต็อก" (Stock Design System)
 * ทำหน้าที่: รวบรวมมาตรฐาน UI Components สำหรับระบบสต็อกแบบดั้งเดิม (Audit & Standard)
 * ประกอบด้วย: Typography, ชุดสี, รูปแบบปุ่ม, และสถานะ Badges เพื่อให้โปรแกรมเมอร์ใช้ตรวจสอบความสม่ำเสมอของ UI
 */

import { Alert } from '@/utils/sweetalert';
import { PageHeader } from '../../components';
import { TbPalette, TbTypography, TbHandClick, TbAlertCircle, TbTags, TbTable, TbIcons } from 'react-icons/tb';
import { 
  FaFloppyDisk, FaArrowLeft, FaBoxOpen, FaPlus, FaXmark, FaListUl
} from 'react-icons/fa6';
import { 
  TbTruckDelivery, TbFileDescription, TbReceiptTax, TbUserCircle, TbCalendarSearch, 
  TbCurrencyBaht, TbTruckReturn, TbCircleCheckFilled, TbArrowsTransferDown, 
  TbSearch
} from 'react-icons/tb';

const StockDesignSystemPage = () => {
  return (
    <div className="min-h-0 space-y-6 animate-in fade-in duration-500 relative">
      <div className="bg-white px-8 py-5 border-b border-gray-100 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <PageHeader 
            icon={TbPalette} 
            title="Stock Design System (Audit & Standard)" 
            breadcrumbs={[{ label: 'Stock' }, { label: 'Design System', active: true }]} 
          />
        </div>
      </div>

      <div className="p-8 max-w-[1600px] mx-auto space-y-10 pb-20">
        
        {/* Typography Section */}
        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
              <TbTypography size={24} />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Typography (ขนาดตัวอักษร)</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-3xl font-medium tracking-tight</p>
                <p className="text-3xl font-medium text-gray-800 tracking-tight">หัวข้อหลัก / ตัวเลขสถิติขนาดใหญ่</p>
              </div>
              <div className="border-b border-gray-100 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-2xl font-semibold tracking-tight</p>
                <p className="text-2xl font-semibold text-gray-800 tracking-tight">หัวข้อรอง / ชื่อหน้าจอ</p>
              </div>
              <div className="border-b border-gray-100 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-xl font-semibold tracking-tight</p>
                <p className="text-xl font-semibold text-gray-800 tracking-tight">หัวข้อระดับย่อย (Section Title)</p>
              </div>
              <div className="border-b border-gray-100 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-[15px] font-medium</p>
                <p className="text-[15px] font-medium text-gray-800">ข้อความทั่วไปใน Input / Card Title</p>
              </div>
            </div>
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-[13px] font-semibold</p>
                <p className="text-[13px] font-semibold text-gray-700">ปุ่มต่างๆ / ข้อความเน้น / Label แบบไม่ Uppercase</p>
              </div>
              <div className="border-b border-gray-100 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-[13px] font-semibold uppercase tracking-wide</p>
                <p className="text-[13px] font-semibold text-gray-400 uppercase tracking-wide">Label ของ Input Form</p>
              </div>
              <div className="border-b border-gray-100 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-[12px] font-medium</p>
                <p className="text-[12px] font-medium text-gray-500">คำอธิบายย่อย / Subtext</p>
              </div>
              <div className="border-b border-gray-100 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-[11px] font-semibold uppercase tracking-widest</p>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">หมวดหมู่ย่อย / หัวข้อเล็กสุด</p>
              </div>
              <div className="pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">text-[10px] font-semibold uppercase tracking-widest</p>
                <p className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest">Metadata / วันที่ / ผู้ทำรายการ</p>
              </div>
            </div>
          </div>
        </section>

        {/* Colors Section */}
        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-rose-50 rounded-xl text-rose-500">
              <TbPalette size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Colors (ชุดสีที่พบในระบบ)</h2>
              <p className="text-sm text-gray-500 mt-1">สรุปสีทั้งหมดที่ถูกใช้งานจริง เพื่อหาจุดที่ซ้ำซ้อนและกำหนดมาตรฐาน</p>
            </div>
          </div>
          
          <div className="space-y-8">
            <div className="p-4 bg-red-50/50 border border-red-100 rounded-2xl">
              <p className="text-[14px] font-semibold text-red-600 mb-3 flex items-center gap-2">
                <TbAlertCircle /> จุดที่ควรปรับปรุง (สีทับซ้อนกัน)
              </p>
              <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
                <li><span className="font-semibold text-gray-800">สีเทา:</span> มีการใช้ทั้ง <code className="text-pink-500">gray</code> และ <code className="text-pink-500">slate</code> สลับกันในหลายจุด</li>
                <li><span className="font-semibold text-gray-800">สีเขียว:</span> มีการใช้ทั้ง <code className="text-pink-500">emerald</code> (หน้า Cost, Recall) และ <code className="text-pink-500">green</code> (หน้า Transfer, Receive)</li>
                <li><span className="font-semibold text-gray-800">สีแดง:</span> มีการใช้ทั้ง <code className="text-pink-500">rose</code> (ปุ่มยกเลิก) และ <code className="text-pink-500">red</code> (สถานะยกเลิก)</li>
                <li><span className="font-semibold text-gray-800">สีหลัก (Primary):</span> มีการใช้ทั้ง <code className="text-pink-500">accent / indigo</code> และ <code className="text-pink-500">blue</code> บางหน้า</li>
              </ul>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-[13px] font-semibold text-gray-700 mb-2">Accent / Indigo (สีหลัก)</p>
                <div className="flex bg-indigo-50 h-10 rounded-lg overflow-hidden border border-gray-100">
                  <div className="flex-1 bg-indigo-50"></div><div className="flex-1 bg-indigo-100"></div><div className="flex-1 bg-indigo-500"></div><div className="flex-1 bg-indigo-600"></div><div className="flex-1 bg-indigo-700"></div>
                </div>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-gray-700 mb-2">Blue (ปุ่ม/สถานะบางหน้า)</p>
                <div className="flex bg-blue-50 h-10 rounded-lg overflow-hidden border border-gray-100">
                  <div className="flex-1 bg-blue-50"></div><div className="flex-1 bg-blue-100"></div><div className="flex-1 bg-blue-200"></div><div className="flex-1 bg-blue-600"></div><div className="flex-1 bg-blue-700"></div>
                </div>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-gray-700 mb-2">Emerald (สำเร็จ - มาตรฐานใหม่)</p>
                <div className="flex bg-emerald-50 h-10 rounded-lg overflow-hidden border border-gray-100">
                  <div className="flex-1 bg-emerald-50"></div><div className="flex-1 bg-emerald-100"></div><div className="flex-1 bg-emerald-500"></div><div className="flex-1 bg-emerald-600"></div><div className="flex-1 bg-emerald-700"></div>
                </div>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-gray-700 mb-2">Green (สำเร็จ - ของเดิม)</p>
                <div className="flex bg-green-50 h-10 rounded-lg overflow-hidden border border-gray-100">
                  <div className="flex-1 bg-green-50"></div><div className="flex-1 bg-green-100"></div><div className="flex-1 bg-green-200"></div><div className="flex-1 bg-green-500"></div><div className="flex-1 bg-green-600"></div>
                </div>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-gray-700 mb-2">Rose (ยกเลิก - มาตรฐานใหม่)</p>
                <div className="flex bg-rose-50 h-10 rounded-lg overflow-hidden border border-gray-100">
                  <div className="flex-1 bg-rose-50"></div><div className="flex-1 bg-rose-100"></div><div className="flex-1 bg-rose-200"></div><div className="flex-1 bg-rose-500"></div><div className="flex-1 bg-rose-600"></div>
                </div>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-gray-700 mb-2">Red (ยกเลิก - ของเดิม)</p>
                <div className="flex bg-red-50 h-10 rounded-lg overflow-hidden border border-gray-100">
                  <div className="flex-1 bg-red-50"></div><div className="flex-1 bg-red-100"></div><div className="flex-1 bg-red-200"></div><div className="flex-1 bg-red-500"></div><div className="flex-1 bg-red-600"></div>
                </div>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-gray-700 mb-2">Amber / Orange (รอดำเนินการ)</p>
                <div className="flex bg-amber-50 h-10 rounded-lg overflow-hidden border border-gray-100">
                  <div className="flex-1 bg-amber-50"></div><div className="flex-1 bg-amber-100"></div><div className="flex-1 bg-amber-500"></div><div className="flex-1 bg-orange-50"></div><div className="flex-1 bg-orange-700"></div>
                </div>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-gray-700 mb-2">Purple (ประมูล / จอง)</p>
                <div className="flex bg-purple-50 h-10 rounded-lg overflow-hidden border border-gray-100">
                  <div className="flex-1 bg-purple-50"></div><div className="flex-1 bg-purple-100"></div><div className="flex-1 bg-purple-200"></div><div className="flex-1 bg-purple-600"></div><div className="flex-1 bg-purple-700"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Buttons Section */}
        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
              <TbHandClick size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Buttons (รูปแบบปุ่ม)</h2>
              <p className="text-sm text-gray-500 mt-1">เปรียบเทียบปุ่มต่างๆ ที่ใช้ในแต่ละหน้า เพื่อเห็นความแตกต่างของขนาดและสี</p>
            </div>
          </div>
          
          <div className="space-y-8">
            {/* Primary Action */}
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">1. Primary Action (บันทึกข้อมูล)</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                  <p className="text-xs font-semibold text-gray-500 mb-3">หน้า Receive / Cost (แบบใหม่มี Shadow)</p>
                  <button type="button" className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-md shadow-emerald-200/50">
                    <FaFloppyDisk className="w-4 h-4" /> บันทึกข้อมูล
                  </button>
                  <code className="block mt-3 text-[10px] text-pink-600 bg-white p-2 rounded border border-gray-200">px-8 py-2.5 bg-emerald-600 text-white rounded-xl text-[13px] font-semibold shadow-md shadow-emerald-200/50</code>
                </div>
                <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                  <p className="text-xs font-semibold text-gray-500 mb-3">หน้า Recall (มี Border แทน Shadow)</p>
                  <button className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500">
                    <FaFloppyDisk className="w-4 h-4" /> บันทึก
                  </button>
                  <code className="block mt-3 text-[10px] text-pink-600 bg-white p-2 rounded border border-gray-200">px-8 py-2.5 bg-emerald-600 text-white rounded-xl text-[13px] font-semibold border border-emerald-500</code>
                </div>
              </div>
            </div>

            {/* Inquiry & New Buttons */}
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">2. Inquiry & New Buttons (เริ่มใหม่ / สอบถาม)</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                  <p className="text-xs font-semibold text-gray-500 mb-3">เริ่มรายการใหม่ (สีฟ้าอ่อน)</p>
                  <button type="button" className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95">
                    <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
                  </button>
                  <code className="block mt-3 text-[10px] text-pink-600 bg-white p-2 rounded border border-gray-200">px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 text-[13px] text-blue-700</code>
                </div>
                <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                  <p className="text-xs font-semibold text-gray-500 mb-3">สอบถาม (สีน้ำเงินเข้มข้น/Indigo)</p>
                  <button type="button" className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95">
                    <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
                  </button>
                  <code className="block mt-3 text-[10px] text-pink-600 bg-white p-2 rounded border border-gray-200">px-4 py-2 border border-indigo-200 rounded-xl bg-white text-[13px] text-indigo-700</code>
                </div>
              </div>
            </div>

            {/* Outline / Cancel Buttons */}
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">3. Cancel / Outline (ออก / ยกเลิก)</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                  <p className="text-xs font-semibold text-gray-500 mb-3">ออก (Rose)</p>
                  <button className="whitespace-nowrap px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-semibold text-rose-500 transition-all">
                    ออก
                  </button>
                </div>
                <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                  <p className="text-xs font-semibold text-gray-500 mb-3">ปิดใบเรียกเก็บ (Red - หน้า Recall)</p>
                  <button className="whitespace-nowrap px-5 py-2.5 border border-red-200 rounded-xl bg-red-50 text-[13px] font-semibold text-red-500 hover:bg-red-500 hover:text-white transition-all">
                    ปิดใบเรียกเก็บ
                  </button>
                </div>
                <div className="p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                  <p className="text-xs font-semibold text-gray-500 mb-3">ล้างตัวกรอง (ลอยๆ ไม่มีกรอบ)</p>
                  <button className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 uppercase tracking-widest underline underline-offset-8 transition-colors">
                    ล้างตัวกรองคลัง
                  </button>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Status Badges Section */}
        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-amber-50 rounded-xl text-amber-500">
              <TbTags size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Status Badges (ป้ายสถานะ)</h2>
              <p className="text-sm text-gray-500 mt-1">รวบรวมป้ายสถานะจากทุกหน้า เพื่อเปรียบเทียบขนาด (px/py, text size, rounded)</p>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="p-4 border border-gray-100 rounded-2xl">
              <p className="text-sm font-semibold text-gray-800 mb-4">1. Main Status (ใช้ px-3.5 py-1.5, text-[12px], rounded-full, bg opacity 50%)</p>
              <div className="flex flex-wrap gap-4">
                <span className="px-3.5 py-1.5 bg-green-100/50 text-green-600 rounded-full text-[12px] font-semibold border border-green-200">รับแล้ว</span>
                <span className="px-3.5 py-1.5 bg-accent-100/50 text-accent-600 rounded-full text-[12px] font-semibold border border-accent-200">รอรับ</span>
                <span className="px-3.5 py-1.5 bg-red-100/50 text-red-500 rounded-full text-[12px] font-semibold border border-red-200">ยกเลิก</span>
              </div>
            </div>

            <div className="p-4 border border-gray-100 rounded-2xl">
              <p className="text-sm font-semibold text-gray-800 mb-4">2. Vehicle Condition & Stock Status (ใช้ px-2 py-0.5, text-[10px], rounded-lg, font-bold)</p>
              <div className="flex flex-wrap gap-4">
                <span className="px-2 py-0.5 bg-gray-50 text-gray-500 rounded-lg text-[10px] font-bold border border-gray-100 uppercase tracking-tighter">รถใหม่</span>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-bold border border-indigo-100 uppercase tracking-tight">พร้อมขาย</span>
                <span className="px-2 py-0.5 bg-orange-50 text-orange-700 rounded-lg text-[10px] font-bold border border-orange-100 uppercase tracking-tight">รับเทิร์น</span>
                <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-lg text-[10px] font-bold border border-purple-100 uppercase tracking-tight">ประมูล</span>
              </div>
            </div>

            <div className="p-4 border border-gray-100 rounded-2xl">
              <p className="text-sm font-semibold text-gray-800 mb-4">3. Unit Counts & Tags (ขนาดเล็กกะทัดรัด)</p>
              <div className="flex flex-wrap gap-4">
                <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-semibold">1 คัน</span>
                <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-semibold">10 คัน</span>
                <div className="flex items-center gap-1 text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                  INV: INV-2026-001
                </div>
                <div className="text-[10px] text-red-500 font-semibold bg-red-50 px-1.5 py-0.5 rounded border border-red-100">
                  ยกเลิก: ข้อมูลผิดพลาด
                </div>
              </div>
            </div>

            <div className="p-4 border border-gray-100 rounded-2xl">
              <p className="text-sm font-semibold text-gray-800 mb-4">4. Stock Aging (ใช้ในหน้า Recall / Dashboard)</p>
              <div className="flex flex-wrap gap-4">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100">45 วัน</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-600 border border-amber-100">120 วัน</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-600 border border-red-100">200 วัน</span>
              </div>
            </div>
          </div>
        </section>

        {/* Table Styles */}
        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-slate-50 rounded-xl text-slate-500">
              <TbTable size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Table Styles (รูปแบบตาราง)</h2>
              <p className="text-sm text-gray-500 mt-1">เปรียบเทียบสีหัวตาราง (Thead) และเอฟเฟกต์การ Hover</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 border-b pb-2">Receive / Transfer / Cost</h3>
              <div className="rounded-xl overflow-hidden border border-gray-200">
                <div className="bg-emerald-950 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FaBoxOpen className="text-emerald-400" />
                    <h3 className="text-white font-bold text-xs uppercase tracking-wide">รายการสินค้า</h3>
                  </div>
                </div>
                <div className="overflow-hidden bg-white">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-emerald-500/20">
                        <th className="px-4 py-3">Column 1</th>
                        <th className="px-4 py-3">Column 2</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-50 hover:bg-emerald-50/30 transition-all">
                        <td className="px-4 py-3 text-sm text-gray-800 font-semibold">Row Data</td>
                        <td className="px-4 py-3 text-sm text-gray-800">Row Data</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-sm text-gray-600">Row Hover: <code className="text-pink-500 bg-gray-50 px-2 py-1 rounded">hover:bg-emerald-50/30 transition-all</code></p>
            </div>
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 border-b pb-2">Inquiry (สอบถาม / Lookup Modal)</h3>
              <div className="rounded-xl overflow-hidden border border-gray-200">
                <div className="bg-indigo-950 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TbSearch className="text-indigo-400" />
                    <h3 className="text-white font-bold text-xs uppercase tracking-wide">Quick Lookup</h3>
                  </div>
                </div>
                <div className="overflow-hidden bg-white">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-200">
                        <th className="px-4 py-3">Column A</th>
                        <th className="px-4 py-3">Column B</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-50 hover:bg-indigo-50/30 transition-all cursor-pointer">
                        <td className="px-4 py-3 text-sm text-gray-800 font-semibold">Search Result</td>
                        <td className="px-4 py-3 text-sm text-gray-800">Search Result</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-sm text-gray-600">Row Hover: <code className="text-pink-500 bg-gray-50 px-2 py-1 rounded">hover:bg-indigo-50/30 transition-all</code></p>
            </div>
            <div className="space-y-4 md:col-span-2">
              <h3 className="font-semibold text-gray-700 border-b pb-2">Recall HQ</h3>
              <div className="rounded-xl overflow-hidden border border-gray-200">
                <div className="bg-[#004e4a] px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TbTruckReturn className="text-emerald-400" />
                    <h3 className="text-white font-bold text-xs uppercase tracking-[0.15em]">รายการรถในสต็อก</h3>
                  </div>
                </div>
                <div className="bg-white">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50/80 text-[10px] font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                        <th className="px-4 py-3 w-10"><input type="checkbox" className="rounded" /></th>
                        <th className="px-4 py-3">Chassis No</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-50 hover:bg-slate-50/50 transition-all">
                        <td className="px-4 py-3"><input type="checkbox" className="rounded" /></td>
                        <td className="px-4 py-3 text-sm font-mono text-gray-800">MLH-12345</td>
                        <td className="px-4 py-3 text-sm text-gray-800">Pending</td>
                      </tr>
                      <tr className="border-b border-emerald-100 bg-emerald-50/40 transition-all">
                        <td className="px-4 py-3"><input type="checkbox" defaultChecked className="rounded text-emerald-500 focus:ring-emerald-500" /></td>
                        <td className="px-4 py-3 text-sm font-mono text-emerald-800 font-semibold">MLH-99999</td>
                        <td className="px-4 py-3 text-sm text-emerald-800 font-semibold">Selected</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-sm text-gray-600">Row Hover: <code className="text-pink-500 bg-gray-50 px-2 py-1 rounded">hover:bg-slate-50/50</code> / Selected: <code className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded">bg-emerald-50/40</code></p>
            </div>
          </div>
        </section>

        {/* Icons Catalog */}
        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-purple-50 rounded-xl text-purple-500">
              <TbIcons size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Icons Catalog (ไอคอนที่ใช้ในระบบ)</h2>
              <p className="text-sm text-gray-500 mt-1">รายการไอคอนที่ถูกเรียกใช้งาน พร้อมหมวดหมู่</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">react-icons/fa6 (FontAwesome 6)</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><FaFloppyDisk /></div> FaFloppyDisk (ปุ่มบันทึก)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><FaArrowLeft /></div> FaArrowLeft (ปุ่มกลับ)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><FaBoxOpen /></div> FaBoxOpen (Dashboard)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><FaPlus /></div> FaPlus (ปุ่มเพิ่ม)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><FaXmark /></div> FaXmark (ยกเลิกตัวกรอง)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><FaListUl /></div> FaListUl (หัวตารางประวัติ)</div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">react-icons/tb (Tabler Icons)</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-indigo-50 rounded flex items-center justify-center text-indigo-600"><TbTruckDelivery /></div> TbTruckDelivery (Receive)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-indigo-50 rounded flex items-center justify-center text-indigo-600"><TbCurrencyBaht /></div> TbCurrencyBaht (Cost)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-indigo-50 rounded flex items-center justify-center text-indigo-600"><TbTruckReturn /></div> TbTruckReturn (Recall)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-indigo-50 rounded flex items-center justify-center text-indigo-600"><TbArrowsTransferDown /></div> TbArrowsTransfer (Transfer)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><TbFileDescription /></div> TbFileDescription (Tab รถ)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><TbReceiptTax /></div> TbReceiptTax (ภาษี)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><TbUserCircle /></div> TbUserCircle (ผู้บันทึก)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><TbCalendarSearch /></div> TbCalendarSearch (วันที่)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><TbCircleCheckFilled /></div> TbCircleCheckFilled (เลือก)</div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><div className="w-8 h-8 bg-gray-50 rounded flex items-center justify-center"><TbSearch /></div> TbSearch (Inquiry)</div>
              </div>
            </div>
          </div>
        </section>

        {/* SweetAlert Section */}
        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-50 rounded-xl text-blue-500">
              <TbAlertCircle size={24} />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">SweetAlert (การแจ้งเตือน)</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <button 
              onClick={() => Alert.success('บันทึกสำเร็จ', 'ข้อมูลถูกจัดเก็บเรียบร้อยแล้ว')}
              className="px-4 py-3 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl font-semibold text-sm hover:bg-emerald-100 transition-colors"
            >
              Success Alert
            </button>
            <button 
              onClick={() => Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้')}
              className="px-4 py-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl font-semibold text-sm hover:bg-rose-100 transition-colors"
            >
              Error Alert
            </button>
            <button 
              onClick={() => Alert.warning('แจ้งเตือน', 'กรุณาตรวจสอบข้อมูลอีกครั้ง')}
              className="px-4 py-3 bg-amber-50 border border-amber-100 text-amber-600 rounded-xl font-semibold text-sm hover:bg-amber-100 transition-colors"
            >
              Warning Alert
            </button>
            <button 
              onClick={() => Alert.info('ข้อมูลเพิ่มเติม', 'ระบบจะทำการรีเซ็ตทุก 24.00 น.')}
              className="px-4 py-3 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl font-semibold text-sm hover:bg-blue-100 transition-colors"
            >
              Info Alert
            </button>
            <button 
              onClick={() => Alert.confirm('ยืนยันการลบ?', 'คุณต้องการลบข้อมูลนี้ใช่หรือไม่').then((res) => { if(res.isConfirmed) Alert.success('ลบสำเร็จ'); })}
              className="px-4 py-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-100 transition-colors"
            >
              Confirm Alert
            </button>
          </div>
          <div className="mt-6 p-4 bg-slate-800 rounded-xl">
            <pre className="text-emerald-400 text-sm overflow-x-auto">
{`import { Alert } from '@/utils/sweetalert';

Alert.success('บันทึกสำเร็จ', 'ข้อมูลถูกจัดเก็บเรียบร้อยแล้ว');
Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
Alert.confirm('ยืนยัน?', 'คุณแน่ใจหรือไม่').then((result) => { ... });`}
            </pre>
          </div>
        </section>

      </div>
    </div>
  );
};

export default StockDesignSystemPage;
