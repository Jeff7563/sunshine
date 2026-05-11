/**
 * หน้า "โปรโมชันการขาย" (Sales Promotion Page)
 * ทำหน้าที่จัดการแคมเปญโปรโมชัน ติดตามสิทธิประโยชน์ และวิเคราะห์ผลลัพธ์การใช้งานโปรโมชันในระบบ Sunshine
 * คุณสมบัติหลัก:
 * 1. ระบบจัดการแคมเปญโปรโมชัน (Promotion Hub) เช่น ส่วนลด % หรือ การซื้อแถม (Buy-Gift)
 * 2. ติดตามประวัติการใช้สิทธิ์ (Usage History) และยอดขายที่เกิดขึ้นจากแต่ละแคมเปญ
 * 3. กำหนดเงื่อนไขแคมเปญ (Campaign Configuration) แยกตามสาขา กลุ่มลูกค้า และช่วงวันที่กำหนด
 * 4. ระบบเลือกสินค้าที่ร่วมรายการ (Product Selection) และตรวจสอบสถานะแคมเปญ (Active/Expired)
 * 5. วิเคราะห์ประสิทธิภาพโปรโมชันผ่านประวัติบันทึกการขายย้อนหลัง
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
  TbPlus, 
  TbHistory, 
  TbChartBar, 
  TbTarget,
  TbSearch,
  TbArrowLeft,
  TbTrash,
  TbCheck,
  TbX,
  TbPrinter
} from 'react-icons/tb';

type PromotionType = 'discount' | 'buy-gift' | 'buy2get1';

interface PromotionConfig {
  id: number;
  name: string;
  type: PromotionType;
  discountPercent: number;
  minPurchase: number;
  startDate: string;
  endDate: string;
  products: string[];
  branch: string;
  customerGroup: string;
}

interface PromotionSaleRecord {
  id: number;
  promotionId: number;
  saleDocNo: string;
  saleAmount: number;
  giftQty: number;
  saleDate: string;
}

const productOptions = ['PRD-1001', 'PRD-1002', 'PRD-1003', 'PRD-2001'];
const today = new Date().toISOString().split('T')[0] ?? '';

const SalesPromotionPage = () => {
  const [view, setView] = useState<'list' | 'entry' | 'history'>('list');
  const [entryTab, setEntryTab] = useState<'info' | 'products'>('info');
  const [search, setSearch] = useState('');
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquirySearch, setInquirySearch] = useState('');
  const [selectedPromo, setSelectedPromo] = useState<PromotionConfig | null>(null);
  
  const [promotions, setPromotions] = useState<PromotionConfig[]>([
    { id: 1, name: 'Summer Sale 2024', type: 'discount', discountPercent: 15, minPurchase: 1000, startDate: '2024-04-01', endDate: '2024-05-31', products: ['PRD-1001', 'PRD-1002'], branch: 'ทุกสาขา', customerGroup: 'ทุกกลุ่ม' },
    { id: 2, name: 'VIP Reward Extra', type: 'buy-gift', discountPercent: 0, minPurchase: 5000, startDate: '2024-01-01', endDate: '2024-12-31', products: ['PRD-2001'], branch: 'สาขากรุงเทพ', customerGroup: 'VIP' },
  ]);

  const [saleRecords] = useState<PromotionSaleRecord[]>([
    { id: 1, promotionId: 1, saleDocNo: 'INV202404001', saleAmount: 1250, giftQty: 0, saleDate: '2024-04-20' },
    { id: 2, promotionId: 2, saleDocNo: 'INV202404042', saleAmount: 8900, giftQty: 1, saleDate: '2024-04-25' },
  ]);

  const mockProducts = [
    { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ (RED)', category: 'ของแถม', stock: 4, unitPrice: 950 },
    { code: 'GF-0002', name: 'เสื้อกันฝน (BLUE)', category: 'ของแถม', stock: 30, unitPrice: 180 },
    { code: 'SP-1201', name: 'ผ้าเบรกหน้า HONDA', category: 'อะไหล่', stock: 10, unitPrice: 420 },
    { code: 'SP-9999', name: 'โช้คอัพหลัง (ตกรุ่น)', category: 'อะไหล่', stock: 15, unitPrice: 2450 },
  ];

  const [inquiryType, setInquiryType] = useState<'promotion' | 'product'>('promotion');

  const [form, setForm] = useState({
    name: '',
    type: 'discount' as PromotionType,
    discountPercent: 0,
    minPurchase: 0,
    startDate: today,
    endDate: today,
    products: [] as string[],
    branch: 'ทุกสาขา',
    customerGroup: 'ทุกกลุ่ม',
  });

  const submitPromotion = () => {
    if (!form.name || form.products.length === 0) {
      void Swal.fire({ title: 'ข้อมูลไม่ครบ', text: 'กรุณาระบุชื่อแคมเปญและสินค้าที่เข้าร่วม', icon: 'warning', confirmButtonColor: '#ea580c' });
      return;
    }
    void Swal.fire({
      title: 'ยืนยันการบันทึกแคมเปญ?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ea580c',
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก'
    }).then((res) => {
      if (res.isConfirmed) {
        setPromotions((prev) => [{ id: Date.now(), ...form }, ...prev]);
        void Swal.fire('สำเร็จ', 'บันทึกแคมเปญใหม่เรียบร้อยแล้ว', 'success');
        setView('list');
      }
    });
  };

  const getStatus = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const n = new Date();
    if (n < s) return { label: 'เร็วๆ นี้', color: 'bg-blue-50 text-blue-600 border-blue-100' };
    if (n > e) return { label: 'หมดอายุ', color: 'bg-slate-50 text-slate-400 border-slate-100' };
    return { label: 'ใช้งานอยู่', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' };
  };

  // UI Helpers
  const FieldLabel = ({ children }: any) => (
    <label className="text-sm font-bold text-gray-600 min-w-[120px] text-right">
      {children}
    </label>
  );

  const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text", placeholder = "" }: any) => (
    <div className="flex-1 relative">
      <input 
        type={type} 
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        readOnly={readOnly}
        placeholder={placeholder}
        className={`w-full px-3 py-2 border ${readOnly ? 'bg-gray-100' : 'bg-white'} border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all text-sm`}
      />
      {Icon && (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
          <Icon size={16} />
        </div>
      )}
    </div>
  );

  // --- VIEW: LIST ---
  if (view === 'list') {
    return (
      <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-8 py-8 animate-in fade-in duration-500 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-orange-600 text-white rounded-lg shadow-xl shadow-orange-600/10">
              <TbTarget size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 tracking-normal">Promotion Hub</h1>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mt-0.5">จัดการแคมเปญโปรโมชันและส่วนลด</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setView('history')}
              className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-600 rounded font-bold hover:bg-gray-50 transition-all active:scale-95"
            >
              <TbHistory size={20} /> ประวัติการใช้สิทธิ์
            </button>
            <button 
              onClick={() => { setForm({ name: '', type: 'discount', discountPercent: 0, minPurchase: 0, startDate: today, endDate: today, products: [], branch: 'ทุกสาขา', customerGroup: 'ทุกกลุ่ม' }); setView('entry'); }}
              className="flex items-center gap-2 px-8 py-3 bg-orange-600 text-white rounded font-bold shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 tracking-wide"
            >
              <TbPlus size={20} /> สร้างแคมเปญใหม่
            </button>
          </div>
        </div>

        <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <div className="w-1 h-5 bg-orange-500 rounded-full" /> แคมเปญทั้งหมด
            </h3>
            <div className="relative w-80">
              <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อแคมเปญ..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">ชื่อแคมเปญ</th>
                  <th className="px-6 py-4 text-center">ประเภท</th>
                  <th className="px-6 py-4 text-center">เริ่ม - สิ้นสุด</th>
                  <th className="px-6 py-4 text-center">สาขา/กลุ่มเป้าหมาย</th>
                  <th className="px-6 py-4 text-right">สิทธิประโยชน์</th>
                  <th className="px-6 py-4 text-center">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {promotions.map((p) => {
                  const status = getStatus(p.startDate, p.endDate);
                  return (
                    <tr key={p.id} className="hover:bg-orange-50/20 transition-colors group cursor-pointer" onClick={() => { setSelectedPromo(p); setView('entry'); }}>
                      <td className="px-6 py-4 font-semibold text-orange-600 group-hover:underline tracking-wide">{p.name}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-widest ${p.type === 'discount' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                          {p.type === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-center font-medium tracking-wide">{p.startDate} - {p.endDate}</td>
                      <td className="px-6 py-4 text-center">
                        <p className="text-xs font-semibold text-gray-700 tracking-wide">{p.branch}</p>
                        <p className="text-[10px] text-gray-400 tracking-wide">{p.customerGroup}</p>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-gray-800 tracking-wide">
                        {p.type === 'discount' ? `${p.discountPercent}% OFF` : 'Free Gift'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold border tracking-widest ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // --- VIEW: HISTORY ---
  if (view === 'history') {
    return (
      <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-8 py-8 animate-in fade-in duration-500 space-y-8">
        <div className="flex items-center gap-4">
          <button onClick={() => setView('list')} className="p-3 bg-white border border-gray-200 text-gray-400 hover:text-orange-600 rounded-lg shadow-sm transition-all">
            <TbArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-normal">ประวัติการใช้สิทธิ์โปรโมชัน</h1>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mt-0.5">ติดตามการใช้งานและยอดขายจากแคมเปญ</p>
          </div>
        </div>

        <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">วันที่ใช้</th>
                <th className="px-6 py-4">แคมเปญ</th>
                <th className="px-6 py-4">เลขที่ใบเสร็จ</th>
                <th className="px-6 py-4 text-right">ยอดขาย</th>
                <th className="px-6 py-4 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {saleRecords.map(rec => (
                <tr key={rec.id} className="hover:bg-gray-50 transition-all">
                  <td className="px-6 py-4 text-gray-400 font-bold">{rec.saleDate}</td>
                  <td className="px-6 py-4 font-black text-gray-700">{promotions.find(p => p.id === rec.promotionId)?.name || 'Unknown'}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg font-mono text-[11px] font-black border border-blue-100">{rec.saleDocNo}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-black text-gray-800 text-lg">฿{rec.saleAmount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black border border-emerald-100 uppercase">ตรวจสอบแล้ว</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    );
  }

  // --- VIEW: ENTRY (FORM) ---
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-full mx-auto bg-white border border-gray-300 rounded shadow-md overflow-hidden flex flex-col">
        {/* Header Section */}
        <div className="bg-gray-200 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
              {selectedPromo ? 'แก้ไขแคมเปญโปรโมชัน' : 'สร้างแคมเปญโปรโมชันใหม่'}
            </h2>
          </div>
          <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-600 transition-colors">
            <TbX size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-50 border-b border-gray-300">
          <button 
            onClick={() => setEntryTab('info')}
            className={`px-8 py-3 text-sm font-bold border-r border-gray-300 ${entryTab === 'info' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            ข้อกำหนดแคมเปญ
          </button>
          <button 
            onClick={() => setEntryTab('products')}
            className={`px-8 py-3 text-sm font-bold border-r border-gray-300 ${entryTab === 'products' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            สินค้าที่ร่วมรายการ
          </button>
        </div>

        {/* Body */}
        <div className="p-8 flex-1 overflow-y-auto min-h-[500px]">
          {entryTab === 'info' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-16 gap-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FieldLabel>ชื่อแคมเปญ</FieldLabel>
                  <FormInputField value={form.name} onChange={(v:any) => setForm({...form, name: v})} placeholder="เช่น Summer Sale..." />
                </div>
                <div className="flex items-center gap-3">
                  <FieldLabel>ประเภทโปร</FieldLabel>
                  <div className="flex bg-gray-100 p-1 rounded gap-1 flex-1">
                    {['discount', 'buy-gift'].map(t => (
                      <button 
                        key={t}
                        onClick={() => setForm({...form, type: t as any})}
                        className={`flex-1 py-1.5 rounded text-[10px] font-bold uppercase transition-all ${form.type === t ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        {t === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <FieldLabel>สาขาที่ร่วม</FieldLabel>
                  <FormInputField value={form.branch} onChange={(v:any) => setForm({...form, branch: v})} />
                </div>
                <div className="flex items-center gap-3">
                  <FieldLabel>กลุ่มลูกค้า</FieldLabel>
                  <FormInputField value={form.customerGroup} onChange={(v:any) => setForm({...form, customerGroup: v})} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FieldLabel>วันที่เริ่ม</FieldLabel>
                  <FormInputField type="date" value={form.startDate} onChange={(v:any) => setForm({...form, startDate: v})} />
                </div>
                <div className="flex items-center gap-3">
                  <FieldLabel>วันที่สิ้นสุด</FieldLabel>
                  <FormInputField type="date" value={form.endDate} onChange={(v:any) => setForm({...form, endDate: v})} />
                </div>
                <div className="flex items-center gap-3">
                  <FieldLabel>ซื้อขั้นต่ำ (฿)</FieldLabel>
                  <FormInputField type="number" value={form.minPurchase} onChange={(v:any) => setForm({...form, minPurchase: Number(v)})} />
                </div>
                <div className="flex items-center gap-3">
                  <FieldLabel>ส่วนลด (%)</FieldLabel>
                  <FormInputField type="number" value={form.discountPercent} onChange={(v:any) => setForm({...form, discountPercent: Number(v)})} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FieldLabel>รหัสโปรโมชัน</FieldLabel>
                  <input value={selectedPromo ? `PRM-${selectedPromo.id}` : 'NEW-PROMO'} className="flex-1 px-3 py-2 border border-red-200 bg-red-50 text-red-600 rounded text-sm font-bold outline-none" readOnly />
                </div>
                <div className="border border-gray-200 p-4 rounded bg-gray-50 text-center space-y-2">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Campaign Status</p>
                  <span className="px-6 py-1 bg-blue-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm inline-block">รอดำเนินการ</span>
                </div>
                <div className="pt-2">
                   <p className="text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-widest ml-1">เงื่อนไขเพิ่มเติม</p>
                   <textarea className="w-full p-3 border border-gray-300 rounded text-sm h-32 outline-none focus:border-orange-500 bg-gray-50/30" placeholder="ระบุรายละเอียด เช่น เฉพาะเงินสดเท่านั้น..."></textarea>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-gray-50 p-6 border border-gray-300 rounded">
                <p className="text-sm font-bold text-gray-600">เลือกสินค้าที่ร่วมรายการแคมเปญนี้</p>
                <span className="text-xs font-black text-orange-600 uppercase tracking-widest">{form.products.length} รายการที่เลือก</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {productOptions.map(p => {
                  const isSelected = form.products.includes(p);
                  return (
                    <button 
                      key={p}
                      onClick={() => setForm({...form, products: isSelected ? form.products.filter(x => x !== p) : [...form.products, p]})}
                      className={`p-6 border-2 rounded-xl transition-all flex flex-col items-center gap-4 ${isSelected ? 'bg-orange-50 border-orange-500' : 'bg-white border-gray-100 hover:border-gray-200'}`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isSelected ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-300'}`}>
                        {isSelected ? <TbCheck size={20} /> : <TbPlus size={20} />}
                      </div>
                      <span className={`font-black text-sm ${isSelected ? 'text-orange-600' : 'text-gray-400'}`}>{p}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="bg-[#0f172a] p-4 flex justify-between items-center">
          <div className="flex gap-2">
            <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbPrinter size={20} /></button>
            <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbChartBar size={20} /></button>
            <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbHistory size={20} /></button>
          </div>
          <div className="flex gap-2.5">
            <button onClick={() => setView('entry')} className="flex items-center gap-2.5 px-8 py-2.5 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-lg"><TbPlus size={18} /> เพิ่ม</button>
            <button className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-slate-500 rounded font-bold cursor-not-allowed border border-slate-600"><TbTrash size={18} /> ลบ</button>
            <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600"><TbSearch size={18} /> สอบถาม</button>
            <button onClick={submitPromotion} className="flex items-center gap-2.5 px-10 py-2.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 shadow-lg"><TbCheck size={18} /> บันทึก</button>
            <button onClick={() => setView('list')} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm text-xs"><TbX size={18} /> ยกเลิก</button>
            <button onClick={() => setView('list')} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm text-xs"><TbArrowLeft size={18} /> ออก</button>
          </div>
        </div>

        {/* Inquiry Modal */}
        {showInquiryModal && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
                <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                    {/* Dark Header */}
                    <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                                    <TbSearch size={22} className="text-orange-500" />
                                </div>
                                <h3 className="text-lg font-bold text-white tracking-tight">สอบถามข้อมูล</h3>
                            </div>
                            
                            <div className="flex bg-[#2a2a2a] p-1 rounded-xl border border-white/5">
                                <button 
                                    onClick={() => setInquiryType('promotion')}
                                    className={`px-6 py-2 rounded-lg text-xs font-bold uppercase transition-all tracking-widest ${inquiryType === 'promotion' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                                >
                                    โปรโมชัน
                                </button>
                                <button 
                                    onClick={() => setInquiryType('product')}
                                    className={`px-6 py-2 rounded-lg text-xs font-bold uppercase transition-all tracking-widest ${inquiryType === 'product' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                                >
                                    ของแถม/อะไหล่
                                </button>
                            </div>
                        </div>
                        <button onClick={() => setShowInquiryModal(false)} className="text-slate-400 hover:text-white transition-colors p-1">
                            <TbX size={22} />
                        </button>
                    </div>
                    {/* Orange top-border line */}
                    <div className="h-[3px] bg-orange-500" />

                    <div className="p-0 bg-white text-left">
                        {/* Search Row */}
                        <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100">
                            <div className="flex-1 relative">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input 
                                    autoFocus
                                    className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                    placeholder={inquiryType === 'promotion' ? "ค้นหาชื่อแคมเปญ หรือ ประเภท..." : "ค้นหารหัส หรือ ชื่อสินค้า..."}
                                    value={inquirySearch}
                                    onChange={(e) => setInquirySearch(e.target.value)}
                                />
                            </div>
                            <button className="h-11 px-10 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3">
                                <TbSearch size={20} /> ค้นหา
                            </button>
                        </div>

                        <div className="overflow-hidden min-h-[400px]">
                            <table className="w-full text-left">
                                {inquiryType === 'promotion' ? (
                                    <>
                                        <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                            <tr className="divide-x divide-slate-50">
                                                <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                                <th className="px-6 py-6 bg-orange-50/60 text-orange-600">ชื่อแคมเปญ / ประเภท</th>
                                                <th className="px-6 py-6 text-center">เริ่ม - สิ้นสุด</th>
                                                <th className="px-6 py-6 text-right">สิทธิประโยชน์</th>
                                                <th className="px-6 py-6 text-center">สถานะ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                            {promotions.filter(p => p.name.toLowerCase().includes(inquirySearch.toLowerCase()) || p.type.toLowerCase().includes(inquirySearch.toLowerCase())).map((p, index) => {
                                                const status = getStatus(p.startDate, p.endDate);
                                                return (
                                                    <tr 
                                                        key={index} 
                                                        className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                                        onDoubleClick={() => { 
                                                            setSelectedPromo(p); 
                                                            setView('entry'); 
                                                            setShowInquiryModal(false); 
                                                        }}
                                                    >
                                                        <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                        <td className="px-6 py-5 bg-orange-50/40">
                                                            <div className="flex flex-col gap-1">
                                                                <span className="text-orange-600 font-bold">{p.name}</span>
                                                                <span className="text-[10px] text-slate-400 uppercase tracking-widest">{p.type === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-5 text-center text-slate-500 font-medium">{p.startDate} - {p.endDate}</td>
                                                        <td className="px-6 py-5 text-right font-black text-slate-900">
                                                            {p.type === 'discount' ? `${p.discountPercent}% OFF` : 'Free Gift'}
                                                        </td>
                                                        <td className="px-6 py-5 text-center">
                                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold border tracking-widest ${status.color}`}>
                                                                {status.label}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </>
                                ) : (
                                    <>
                                        <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                            <tr className="divide-x divide-slate-50">
                                                <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                                <th className="px-6 py-6 bg-orange-50/60 text-orange-600">รหัสสินค้า / รายการ</th>
                                                <th className="px-6 py-6 text-center">ประเภท</th>
                                                <th className="px-6 py-6 text-right">คงเหลือ</th>
                                                <th className="px-6 py-6 text-right">ต้นทุน</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                            {mockProducts.filter(p => p.code.toLowerCase().includes(inquirySearch.toLowerCase()) || p.name.toLowerCase().includes(inquirySearch.toLowerCase())).map((p, index) => (
                                                <tr 
                                                    key={index} 
                                                    className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                                    onDoubleClick={() => { 
                                                        if(entryTab === 'products') setForm({...form, products: [...form.products, p.code]}); 
                                                        setShowInquiryModal(false); 
                                                    }}
                                                >
                                                    <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                    <td className="px-6 py-5 bg-orange-50/40">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-orange-600 font-bold">{p.code}</span>
                                                            <span className="text-slate-400 font-bold text-[11px]">{p.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 text-center">
                                                        <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${p.category === 'ของแถม' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                                            {p.category}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5 text-right font-bold text-slate-500">{p.stock}</td>
                                                    <td className="px-6 py-5 text-right font-black text-slate-900">฿{p.unitPrice.toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </>
                                )}
                            </table>
                        </div>

                        <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                                {inquiryType === 'promotion' ? `${promotions.length} แคมเปญ` : `${mockProducts.length} รายการสินค้า`} — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
                            </span>
                            <div className="flex gap-4">
                                <button onClick={() => setShowInquiryModal(false)} className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                                <button 
                                    onClick={() => setShowInquiryModal(false)}
                                    className="px-12 py-4 bg-orange-100 text-orange-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-orange-200 transition-all active:scale-95 shadow-sm"
                                >
                                    ตกลง
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default SalesPromotionPage;
