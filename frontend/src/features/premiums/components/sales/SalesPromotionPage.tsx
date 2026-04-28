/**
 * หน้า "โปรโมชันการขาย" (Modern Enterprise Edition)
 * จัดการแคมเปญโปรโมชัน ติดตามยอดขาย และวิเคราะห์ผลลัพธ์ด้วย UI ที่คลีนและพรีเมียม
 */
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { 
  TbPlus, TbHistory, TbChartBar, 
  TbGift, TbDiscount, TbBuildingStore,
  TbCalendar, TbTrash, TbCheck,
  TbArrowRight, TbFlame, TbCircleCheck, TbClock,
  TbLayoutDashboard, TbListDetails, TbSettings,
  TbExternalLink, TbTarget, TbFilter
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
  const [activeView, setActiveView] = useState<'overview' | 'create' | 'records'>('overview');
  const [selectedPromo, setSelectedPromo] = useState<PromotionConfig | null>(null);
  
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

  const [promotions, setPromotions] = useState<PromotionConfig[]>([
    { id: 1, name: 'Summer Sale 2024', type: 'discount', discountPercent: 15, minPurchase: 1000, startDate: '2024-04-01', endDate: '2024-05-31', products: ['PRD-1001', 'PRD-1002'], branch: 'ทุกสาขา', customerGroup: 'ทุกกลุ่ม' },
    { id: 2, name: 'VIP Reward Extra', type: 'buy-gift', discountPercent: 0, minPurchase: 5000, startDate: '2024-01-01', endDate: '2024-12-31', products: ['PRD-2001'], branch: 'สาขากรุงเทพ', customerGroup: 'VIP' },
  ]);

  const [saleRecords, setSaleRecords] = useState<PromotionSaleRecord[]>([
    { id: 1, promotionId: 1, saleDocNo: 'INV202404001', saleAmount: 1250, giftQty: 0, saleDate: '2024-04-20' },
    { id: 2, promotionId: 2, saleDocNo: 'INV202404042', saleAmount: 8900, giftQty: 1, saleDate: '2024-04-25' },
  ]);

  const [saleForm, setSaleForm] = useState({
    promotionId: 0,
    saleDocNo: '',
    saleAmount: 0,
    giftQty: 0,
    saleDate: today,
  });

  const submitPromotion = () => {
    if (!form.name || form.products.length === 0) {
      void Swal.fire({ title: 'ข้อมูลไม่ครบ', text: 'กรุณาระบุชื่อแคมเปญและสินค้าที่เข้าร่วม', icon: 'warning', confirmButtonColor: '#f97316' });
      return;
    }
    setPromotions((prev) => [{ id: Date.now(), ...form }, ...prev]);
    setForm({ name: '', type: 'discount', discountPercent: 0, minPurchase: 0, startDate: today, endDate: today, products: [], branch: 'ทุกสาขา', customerGroup: 'ทุกกลุ่ม' });
    void Swal.fire({ title: 'สำเร็จ', text: 'สร้างแคมเปญใหม่เรียบร้อย', icon: 'success', confirmButtonColor: '#3b82f6' });
    setActiveView('overview');
  };

  const submitPromotionSale = () => {
    if (!saleForm.promotionId || !saleForm.saleDocNo || saleForm.saleAmount <= 0) {
      void Swal.fire({ title: 'ข้อมูลไม่ครบ', text: 'กรุณาระบุข้อมูลการขายให้ครบถ้วน', icon: 'warning', confirmButtonColor: '#f97316' });
      return;
    }
    setSaleRecords((prev) => [{ id: Date.now(), ...saleForm }, ...prev]);
    setSaleForm({ promotionId: 0, saleDocNo: '', saleAmount: 0, giftQty: 0, saleDate: today });
    void Swal.fire({ title: 'บันทึกสำเร็จ', text: 'ข้อมูลการใช้โปรโมชันถูกบันทึกแล้ว', icon: 'success', confirmButtonColor: '#3b82f6' });
  };

  const totalPromoSales = useMemo(() => saleRecords.reduce((sum, item) => sum + item.saleAmount, 0), [saleRecords]);

  const getStatus = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const n = new Date();
    if (n < s) return { label: 'Upcoming', color: 'text-blue-500 bg-blue-50 border-blue-100' };
    if (n > e) return { label: 'Expired', color: 'text-slate-400 bg-slate-50 border-slate-100' };
    return { label: 'Active', color: 'text-emerald-500 bg-emerald-50 border-emerald-100' };
  };

  const getUsageStats = (id: number) => {
    const records = saleRecords.filter(r => r.promotionId === id);
    return {
      count: records.length,
      total: records.reduce((s, r) => s + r.saleAmount, 0),
    };
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans antialiased text-slate-900 pb-20">
      
      {/* Main Content */}
      <div className="p-12 max-w-[1600px] mx-auto space-y-12 animate-in fade-in duration-700">
        
        {/* Top Tab Navigation */}
        <div className="flex justify-center">
          <div className="inline-flex bg-white p-2 rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-white/60 gap-2">
            {[
              { id: 'overview', icon: TbLayoutDashboard, label: 'แดชบอร์ด' },
              { id: 'create', icon: TbPlus, label: 'สร้างโปรโมชัน' },
              { id: 'records', icon: TbListDetails, label: 'ประวัติการใช้' },
            ].map(nav => (
              <button 
                key={nav.id}
                onClick={() => { setActiveView(nav.id as any); setSelectedPromo(null); }}
                className={`flex items-center gap-3 px-10 py-4 rounded-[1.8rem] text-xs font-black uppercase tracking-widest transition-all ${activeView === nav.id ? 'bg-orange-600 text-white shadow-xl shadow-orange-200' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
              >
                <nav.icon size={20} />
                {nav.label}
              </button>
            ))}
          </div>
        </div>

        {/* Enhanced Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-8 rounded-[3rem] shadow-xl shadow-slate-200/40 border border-white/60 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-1000" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
                <span className="px-3 py-1 bg-orange-100 text-orange-600 rounded-lg text-[9px] font-black uppercase tracking-widest">Premium Promotion System</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-800 leading-none">
              {activeView === 'overview' ? 'Promotion Hub' : activeView === 'create' ? 'Create Campaign' : 'Usage History'}
            </h1>
            <p className="text-slate-400 font-bold text-sm mt-3 uppercase tracking-[0.2em]">
              {activeView === 'overview' ? 'จัดการและวิเคราะห์ผลลัพธ์แคมเปญอัจฉริยะ' : 'ออกแบบและตั้งค่าโปรโมชันสำหรับสาขา'}
            </p>
          </div>
          
          <div className="flex items-center gap-10 relative z-10 mt-8 md:mt-0">
            <div className="flex items-center gap-4 border-r border-slate-100 pr-10">
              <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
                  <TbTarget size={24} />
              </div>
              <div className="text-left">
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Influence Sales</p>
                <p className="text-2xl font-black text-slate-800 tracking-tighter">{totalPromoSales.toLocaleString()} ฿</p>
              </div>
            </div>
            <button onClick={() => setActiveView('records')} className="p-5 bg-slate-900 rounded-[1.5rem] text-white hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95 group">
              <TbHistory size={26} className="group-hover:rotate-12 transition-transform" />
            </button>
          </div>
        </header>

          {activeView === 'overview' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-start">
              
              {/* Promotion Grid Section */}
              <div className="xl:col-span-8 space-y-10">
                 <div className="flex justify-between items-center bg-white/40 p-2 rounded-[2rem]">
                    <div className="flex items-center gap-6 px-4">
                       <h3 className="text-xl font-black text-slate-800 tracking-tight">Active Campaigns</h3>
                       <div className="h-6 w-px bg-slate-200" />
                       <span className="text-sm font-black text-slate-400 uppercase tracking-widest">{promotions.length} แคมเปญ</span>
                    </div>
                    <div className="flex gap-2 p-1 bg-white border border-slate-100 rounded-2xl">
                       <button className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black shadow-lg">ทั้งหมด</button>
                       <button className="px-6 py-2.5 text-slate-400 hover:text-slate-600 rounded-xl text-xs font-black transition-all">กำลังรัน</button>
                       <button className="px-3 py-2.5 text-slate-300"><TbFilter size={18} /></button>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {promotions.map(p => {
                      const status = getStatus(p.startDate, p.endDate);
                      const usage = getUsageStats(p.id);
                      const isSelected = selectedPromo?.id === p.id;
                      
                      return (
                        <div 
                          key={p.id}
                          onClick={() => setSelectedPromo(p)}
                          className={`group p-8 rounded-[2.5rem] bg-white border transition-all cursor-pointer relative overflow-hidden ${isSelected ? 'border-orange-500 ring-8 ring-orange-500/5 shadow-2xl -translate-y-2' : 'border-slate-100 hover:shadow-2xl hover:border-slate-200 shadow-sm hover:-translate-y-1'}`}
                        >
                          {isSelected && <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-bl-[5rem] -mr-10 -mt-10" />}
                          
                          <div className="flex justify-between items-start mb-6 relative z-10">
                            <div className={`p-4 rounded-[1.25rem] shadow-sm ${p.type === 'discount' ? 'bg-indigo-600 text-white' : 'bg-orange-500 text-white'} group-hover:scale-110 transition-transform duration-500`}>
                              {p.type === 'discount' ? <TbDiscount size={24} /> : <TbGift size={24} />}
                            </div>
                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase border shadow-sm ${status.color}`}>
                              {status.label}
                            </span>
                          </div>
 
                          <h4 className="text-xl font-black text-slate-800 mb-1 leading-none group-hover:text-orange-600 transition-colors tracking-tight">{p.name}</h4>
                          <div className="flex items-center gap-2 mb-8">
                             <TbBuildingStore className="text-slate-300" size={12} />
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{p.branch}</span>
                             <span className="text-slate-200 mx-1">•</span>
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{p.customerGroup}</span>
                          </div>
 
                          <div className="space-y-4 relative z-10">
                            <div className="flex justify-between items-end">
                               <div>
                                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">Performance</p>
                                  <p className="text-base font-black text-slate-700">{usage.count} <span className="text-[10px] font-bold text-slate-400">Trans.</span></p>
                               </div>
                               <div className="text-right">
                                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">Conversion</p>
                                  <p className="text-base font-black text-emerald-500">+{Math.min(usage.count * 12, 100)}%</p>
                               </div>
                            </div>
                            <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100 p-0.5">
                               <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full transition-all duration-1000" style={{ width: `${Math.min((usage.count / 10) * 100, 100)}%` }} />
                            </div>
                            <div className="flex justify-between items-center pt-1">
                               <div className="flex items-center gap-2 text-slate-400">
                                  <TbCalendar size={14} />
                                  <p className="text-[11px] font-bold">{p.startDate} – {p.endDate}</p>
                               </div>
                               <TbExternalLink className="text-slate-200 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" size={18} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                 </div>
              </div>

              {/* Enhanced Detail Panel */}
              <div className="xl:col-span-4 sticky top-12">
                 <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white shadow-3xl shadow-slate-900/50 relative overflow-hidden min-h-[600px] flex flex-col">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-50" />
                    
                    {!selectedPromo ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 relative z-10">
                         <div className="w-32 h-32 bg-white/5 rounded-[2.5rem] flex items-center justify-center text-white/20 border border-white/10 shadow-inner group">
                            <TbListDetails size={64} className="group-hover:scale-110 transition-transform duration-500" />
                         </div>
                         <div>
                            <h4 className="text-2xl font-black text-white/90 tracking-tight">Campaign Intelligence</h4>
                            <p className="text-sm font-medium text-white/30 mt-3 max-w-[200px] mx-auto leading-relaxed uppercase tracking-widest">เลือกแคมเปญจากรายการเพื่อดูสถิติและรายละเอียดเชิงลึก</p>
                         </div>
                         <button onClick={() => setActiveView('create')} className="px-8 py-3 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/60 hover:bg-white/10 hover:text-white transition-all">เริ่มสร้างใหม่</button>
                      </div>
                    ) : (
                      <div className="space-y-8 animate-in slide-in-from-right-12 duration-700 relative z-10">
                         <div className="flex justify-between items-start">
                            <div>
                               <span className="px-3 py-1 bg-orange-500 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] shadow-lg shadow-orange-500/20">Promotion Profile</span>
                               <h3 className="text-2xl font-black leading-tight mt-3 tracking-tighter">{selectedPromo.name}</h3>
                            </div>
                            <button onClick={() => setSelectedPromo(null)} className="p-2.5 bg-white/5 hover:bg-red-500/20 hover:text-red-400 rounded-xl text-white/20 transition-all"><TbTrash size={20} /></button>
                         </div>
 
                         <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 p-5 rounded-[1.5rem] border border-white/10 backdrop-blur-sm group hover:bg-white/10 transition-all">
                               <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1.5">ยอดขายสะสม</p>
                               <p className="text-xl font-black text-orange-400 tracking-tighter group-hover:scale-105 transition-transform">{getUsageStats(selectedPromo.id).total.toLocaleString()} ฿</p>
                            </div>
                            <div className="bg-white/5 p-5 rounded-[1.5rem] border border-white/10 backdrop-blur-sm group hover:bg-white/10 transition-all">
                               <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1.5">สิทธิประโยชน์</p>
                               <p className="text-xl font-black text-blue-400 tracking-tighter group-hover:scale-105 transition-transform">
                                 {selectedPromo.type === 'discount' ? `${selectedPromo.discountPercent}% OFF` : 'GIFT ITEM'}
                               </p>
                            </div>
                         </div>

                         <div className="space-y-4">
                            <div className="flex items-center justify-between">
                               <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Participating SKUs</p>
                               <span className="text-[9px] font-black text-emerald-400">{selectedPromo.products.length} Products</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                               {selectedPromo.products.map(p => (
                                 <div key={p} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[10px] font-black text-white/80 flex items-center gap-1.5 hover:bg-white/20 transition-all cursor-default">
                                    <TbCircleCheck size={12} className="text-emerald-500" /> {p}
                                 </div>
                               ))}
                            </div>
                         </div>
 
                         <div className="pt-6 border-t border-white/10 space-y-4">
                            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Timeline & Reach</p>
                            <div className="flex items-center gap-4 group">
                               <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-all duration-500"><TbCalendar size={22} /></div>
                               <div className="flex-1">
                                  <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1 leading-none">Start Active</p>
                                  <p className="text-base font-black text-white/90 leading-none">{selectedPromo.startDate}</p>
                               </div>
                            </div>
                            <div className="flex items-center gap-4 group">
                               <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover:bg-white group-hover:text-slate-900 transition-all duration-500"><TbClock size={22} /></div>
                               <div className="flex-1">
                                  <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1 leading-none">End Expiry</p>
                                  <p className="text-base font-black text-white/90 leading-none">{selectedPromo.endDate}</p>
                               </div>
                            </div>
                         </div>
 
                         <div className="mt-auto pt-8">
                            <button className="w-full py-4 bg-gradient-to-r from-orange-600 to-orange-400 hover:from-orange-500 hover:to-orange-300 text-white rounded-2xl font-black text-xs transition-all shadow-2xl shadow-orange-600/40 active:scale-95 flex items-center justify-center gap-3">
                              <TbChartBar size={18} /> ออกรายงานสรุปแคมเปญ
                            </button>
                         </div>
                      </div>
                    )}
                 </div>
              </div>
            </div>
          )}

          {activeView === 'create' && (
            <div className="max-w-5xl mx-auto space-y-12 animate-in slide-in-from-bottom-12 duration-1000 pb-20">
               <div className="bg-white rounded-[4rem] shadow-3xl shadow-slate-200/60 border border-white/60 overflow-hidden relative">
                  <div className="p-14 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                    <div>
                      <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-none">New Campaign Design</h3>
                      <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mt-3">สร้างข้อกำหนดและเงื่อนไขโปรโมชันใหม่</p>
                    </div>
                    <div className="w-16 h-16 bg-orange-500/10 text-orange-600 rounded-[1.5rem] flex items-center justify-center">
                       <TbPlus size={32} />
                    </div>
                  </div>

                  <div className="p-16 space-y-14">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-14">
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-2">Campaign Name</label>
                        <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="ระบุชื่อโปรโมชัน..." className="w-full px-8 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 focus:bg-white focus:border-orange-500 focus:ring-8 focus:ring-orange-500/5 outline-none transition-all font-black text-lg placeholder:text-slate-300 shadow-inner" />
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-2">Promotion Type</label>
                        <div className="flex bg-slate-100 p-2 rounded-[2rem] gap-2 shadow-inner">
                           {['discount', 'buy-gift'].map(t => (
                             <button key={t} onClick={() => setForm({...form, type: t as any})} className={`flex-1 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${form.type === t ? 'bg-white text-orange-600 shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}>
                               {t === 'discount' ? 'Percent Discount' : 'Gift Item Reward'}
                             </button>
                           ))}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-2">Campaign Schedule</label>
                        <div className="flex items-center gap-4">
                           <div className="flex-1 relative">
                              <TbCalendar className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                              <input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="w-full pl-16 pr-6 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 focus:bg-white focus:border-orange-500 outline-none transition-all font-black text-sm" />
                           </div>
                           <TbArrowRight className="text-slate-300" />
                           <div className="flex-1 relative">
                              <TbCalendar className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                              <input type="date" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} className="w-full pl-16 pr-6 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 focus:bg-white focus:border-orange-500 outline-none transition-all font-black text-sm" />
                           </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-2">Target & Benefits</label>
                        <div className="flex gap-6">
                           <div className="w-32 relative">
                              <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-sm">%</span>
                              <input type="number" value={form.discountPercent} onChange={e => setForm({...form, discountPercent: Number(e.target.value)})} placeholder="0" className="w-full pl-8 pr-12 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 focus:bg-white focus:border-orange-500 outline-none transition-all font-black text-lg text-orange-600" />
                           </div>
                           <div className="flex-1 relative">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-sm">Min. ฿</span>
                              <input type="number" value={form.minPurchase} onChange={e => setForm({...form, minPurchase: Number(e.target.value)})} placeholder="0.00" className="w-full pl-20 pr-8 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 focus:bg-white focus:border-orange-500 outline-none transition-all font-black text-lg" />
                           </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-8">
                       <div className="flex justify-between items-center px-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Applicable Products</label>
                          <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{form.products.length} Selected</span>
                       </div>
                       <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                          {productOptions.map(p => (
                            <button 
                              key={p} 
                              onClick={() => setForm({...form, products: form.products.includes(p) ? form.products.filter(x => x!==p) : [...form.products, p]})}
                              className={`py-6 rounded-[2.5rem] border-2 transition-all duration-500 font-black text-sm flex flex-col items-center gap-3 ${form.products.includes(p) ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-105' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200 hover:bg-slate-50'}`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${form.products.includes(p) ? 'bg-orange-500 text-white' : 'bg-slate-50 text-slate-200'}`}>
                                 {form.products.includes(p) ? <TbCheck size={16} /> : <div className="w-2 h-2 rounded-full bg-current" />}
                              </div>
                              {p}
                            </button>
                          ))}
                       </div>
                    </div>

                    <div className="flex justify-between items-center pt-14 border-t border-slate-50">
                       <button onClick={() => setActiveView('overview')} className="text-sm font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors">Discard Draft</button>
                       <button onClick={submitPromotion} className="px-20 py-6 bg-gradient-to-r from-blue-600 to-blue-400 hover:from-blue-500 hover:to-blue-300 text-white rounded-[2.5rem] font-black text-sm transition-all shadow-3xl shadow-blue-600/30 active:scale-95 flex items-center gap-4">
                         <TbCircleCheck size={24} /> Create Campaign
                       </button>
                    </div>
                  </div>
               </div>
            </div>
          )}

          {activeView === 'records' && (
            <div className="space-y-12 animate-in fade-in duration-700 pb-20">
               {/* Minimal Entry Form */}
               <div className="bg-white rounded-[3.5rem] shadow-xl shadow-slate-200/30 border border-white/60 p-12">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
                    <div>
                      <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-none">Record Log</h3>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-3">ลงทะเบียนการใช้งานโปรโมชันจากการขายหน้าสาขา</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-end">
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-4">Select Campaign</label>
                       <select value={saleForm.promotionId} onChange={e => setSaleForm({...saleForm, promotionId: Number(e.target.value)})} className="w-full px-8 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 font-black outline-none focus:bg-white focus:border-orange-500 transition-all text-sm appearance-none shadow-inner">
                          <option value={0}>ค้นหาชื่อแคมเปญ...</option>
                          {promotions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                       </select>
                    </div>
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-4">Invoice No.</label>
                       <input value={saleForm.saleDocNo} onChange={e => setSaleForm({...saleForm, saleDocNo: e.target.value})} placeholder="INV-2024-XXX" className="w-full px-8 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 font-black outline-none focus:bg-white focus:border-orange-500 transition-all text-sm shadow-inner" />
                    </div>
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-4">Gross Sale (฿)</label>
                       <input type="number" value={saleForm.saleAmount} onChange={e => setSaleForm({...saleForm, saleAmount: Number(e.target.value)})} className="w-full px-8 py-5 rounded-[2rem] bg-slate-50 border border-slate-100 font-black outline-none focus:bg-white focus:border-orange-500 transition-all text-sm shadow-inner" />
                    </div>
                    <button onClick={submitPromotionSale} className="py-5 bg-slate-900 text-white rounded-[2rem] font-black text-sm hover:bg-black transition-all shadow-2xl shadow-slate-900/20 active:scale-95 flex items-center justify-center gap-3">
                      <TbCheck size={20} /> ยืนยันบันทึก
                    </button>
                  </div>
               </div>

               {/* Clean Data Table */}
               <div className="bg-white rounded-[3.5rem] shadow-xl shadow-slate-200/30 border border-white/60 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50/50 border-b border-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.25em]">
                       <tr>
                          <th className="px-12 py-8">Active Date</th>
                          <th className="px-12 py-8">Campaign Reference</th>
                          <th className="px-12 py-8">Source Doc</th>
                          <th className="px-12 py-8 text-right">Transaction Val.</th>
                          <th className="px-12 py-8 text-center">Status</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                       {saleRecords.map(rec => (
                         <tr key={rec.id} className="hover:bg-slate-50/30 transition-all group">
                            <td className="px-12 py-8 font-bold text-slate-400 text-xs">{rec.saleDate}</td>
                            <td className="px-12 py-8">
                               <p className="font-black text-slate-700 tracking-tight text-base group-hover:text-orange-600 transition-colors">{promotions.find(p => p.id === rec.promotionId)?.name || 'Unknown Campaign'}</p>
                            </td>
                            <td className="px-12 py-8">
                               <span className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl font-mono text-[10px] font-black border border-blue-100 tracking-widest">{rec.saleDocNo}</span>
                            </td>
                            <td className="px-12 py-8 text-right font-black text-slate-800 text-lg tracking-tighter">{rec.saleAmount.toLocaleString()} ฿</td>
                            <td className="px-12 py-8 text-center">
                               <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black border border-emerald-100 uppercase tracking-widest">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Verified
                               </div>
                            </td>
                         </tr>
                       ))}
                       {saleRecords.length === 0 && (
                         <tr>
                            <td colSpan={5} className="px-12 py-20 text-center text-slate-300 font-bold italic uppercase tracking-widest">No usage data found</td>
                         </tr>
                       )}
                    </tbody>
                  </table>
               </div>
            </div>
          )}
        </div>
      </div>
    );
  };

export default SalesPromotionPage;
