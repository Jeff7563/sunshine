/**
 * หน้า "ขายรถจักรยานยนต์พร้อมของแถม"
 * ทำหน้าที่จัดการขั้นตอนการขายรถ ตั้งแต่กรอกข้อมูลรถ, เลือกวิธีการชำระเงิน, เลือกโปรโมชัน และจัดสรรของแถม
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { 
  TbMotorbike, 
  TbCreditCard, 
  TbGift, 
  TbFileCheck, 
  TbChevronRight, 
  TbChevronLeft,
  TbTrash,
  TbPlus,
  TbPrinter
} from 'react-icons/tb';

type Step = 1 | 2 | 3 | 4;
type PaymentMethod = 'cash' | 'installment';

interface GiftItem {
  id: string;
  code: string;
  name: string;
  qty: number;
}

interface SaleRecord {
  id: number;
  docNo: string;
  saleDate: string;
  customerName: string;
  chassisNo: string;
  model: string;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  gifts: GiftItem[];
}

const today = new Date().toISOString().split('T')[0] ?? '';

const ProductSalesPage = () => {
  const [step, setStep] = useState<Step>(1);
  
  // Form State
  const [saleForm, setSaleForm] = useState({
    docNo: 'SALE-' + Date.now().toString().slice(-6),
    saleDate: today,
    customerName: '',
    // Step 1: Vehicle
    model: '',
    color: '',
    chassisNo: '',
    engineNo: '',
    // Step 2: Payment
    paymentMethod: 'cash' as PaymentMethod,
    price: 0,
    downPayment: 0,
    installments: 12,
    interestRate: 0,
    // Step 3: Promotions & Gifts
    promotionId: '',
    selectedGifts: [] as GiftItem[],
  });

  const [history, setHistory] = useState<SaleRecord[]>([]);

  // Mock Data
  const promotionOptions = [
    { id: 'P001', name: 'โปรแรงรับหน้าร้อน (ส่วนลด 2,000)' },
    { id: 'P002', name: 'ซื้อรถแถมทอง (มูลค่า 1,000)' },
    { id: 'P003', name: 'ขับฟรี 90 วัน' },
  ];

  const giftStockOptions = [
    { code: 'GF-001', name: 'หมวกกันน็อกเต็มใบ' },
    { code: 'GF-002', name: 'เสื้อกันฝน' },
    { code: 'GF-003', name: 'พวงกุญแจ' },
    { code: 'GF-004', name: 'น้ำมันเครื่อง 1 ลิตร' },
  ];

  const [tempGiftCode, setTempGiftCode] = useState('');
  const [tempGiftQty, setTempGiftQty] = useState(1);

  const addGift = () => {
    if (!tempGiftCode) return;
    const gift = giftStockOptions.find(g => g.code === tempGiftCode);
    if (!gift) return;

    setSaleForm(prev => {
      const existing = prev.selectedGifts.find(g => g.code === tempGiftCode);
      if (existing) {
        return {
          ...prev,
          selectedGifts: prev.selectedGifts.map(g => 
            g.code === tempGiftCode ? { ...g, qty: g.qty + tempGiftQty } : g
          )
        };
      }
      return {
        ...prev,
        selectedGifts: [...prev.selectedGifts, { id: Date.now().toString(), code: gift.code, name: gift.name, qty: tempGiftQty }]
      };
    });
    setTempGiftCode('');
    setTempGiftQty(1);
  };

  const removeGift = (id: string) => {
    setSaleForm(prev => ({
      ...prev,
      selectedGifts: prev.selectedGifts.filter(g => g.id !== id)
    }));
  };

  const nextStep = () => {
    if (step === 1 && (!saleForm.customerName || !saleForm.chassisNo || !saleForm.model)) {
      void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลลูกค้าและข้อมูลรถให้ครบถ้วน', 'warning');
      return;
    }
    if (step === 2 && saleForm.price <= 0) {
      void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกราคาขาย', 'warning');
      return;
    }
    setStep((prev) => (prev + 1) as Step);
  };

  const prevStep = () => setStep((prev) => (prev - 1) as Step);

  const submitSale = () => {
    const newRecord: SaleRecord = {
      id: Date.now(),
      docNo: saleForm.docNo,
      saleDate: saleForm.saleDate,
      customerName: saleForm.customerName,
      chassisNo: saleForm.chassisNo,
      model: saleForm.model,
      paymentMethod: saleForm.paymentMethod,
      totalAmount: saleForm.price,
      gifts: saleForm.selectedGifts,
    };

    setHistory(prev => [newRecord, ...prev]);
    void Swal.fire('สำเร็จ', 'บันทึกการขายและตัดสต๊อกเรียบร้อย', 'success');
    
    // Reset Form
    setSaleForm({
      docNo: 'SALE-' + Date.now().toString().slice(-6),
      saleDate: today,
      customerName: '',
      model: '',
      color: '',
      chassisNo: '',
      engineNo: '',
      paymentMethod: 'cash',
      price: 0,
      downPayment: 0,
      installments: 12,
      interestRate: 0,
      promotionId: '',
      selectedGifts: [],
    });
    setStep(1);
  };

  const renderStepIndicator = () => (
    <div className="mb-8 flex items-center justify-center space-x-4">
      {[1, 2, 3, 4].map((s) => (
        <div key={s} className="flex items-center">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 font-bold transition-colors
            ${step === s ? 'border-primary-600 bg-primary-600 text-white' : 
              step > s ? 'border-primary-600 bg-primary-50 text-primary-600' : 'border-gray-200 bg-white text-gray-400'}`}>
            {step > s ? <TbFileCheck size={20} /> : s}
          </div>
          {s < 4 && <div className={`h-1 w-8 sm:w-16 ${step > s ? 'bg-primary-600' : 'bg-gray-200'}`} />}
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-800">ขายรถและของแถม</h1>
            <p className="mt-1 text-sm text-gray-500">บันทึกการขายรถจักรยานยนต์พร้อมระบบตัดสต๊อกของแถมอัตโนมัติ</p>
          </div>
          <Link
            to="/premiums/promotions"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-50 px-4 py-2 text-sm font-bold text-primary-600 hover:bg-primary-100"
          >
            <TbGift size={18} /> จัดการโปรโมชัน
          </Link>
        </div>
      </section>

      {renderStepIndicator()}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Form Area */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm min-h-[400px]">
            {step === 1 && (
              <div className="space-y-4 animate-fadeIn">
                <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
                  <TbMotorbike className="text-primary-600" /> ข้อมูลลูกค้และรถที่ขาย
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 ml-1">ชื่อ-นามสกุลลูกค้า</label>
                    <input value={saleForm.customerName} onChange={e => setSaleForm(p => ({...p, customerName: e.target.value}))} placeholder="ระบุชื่อลูกค้า" className="w-full rounded-xl border border-gray-200 px-4 py-2.5" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 ml-1">วันที่ขาย</label>
                    <input type="date" value={saleForm.saleDate} onChange={e => setSaleForm(p => ({...p, saleDate: e.target.value}))} className="w-full rounded-xl border border-gray-200 px-4 py-2.5" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 ml-1">รุ่นรถ</label>
                    <input value={saleForm.model} onChange={e => setSaleForm(p => ({...p, model: e.target.value}))} placeholder="เช่น HONDA Wave 110i" className="w-full rounded-xl border border-gray-200 px-4 py-2.5" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 ml-1">สีรถ</label>
                    <input value={saleForm.color} onChange={e => setSaleForm(p => ({...p, color: e.target.value}))} placeholder="เช่น แดง-ดำ" className="w-full rounded-xl border border-gray-200 px-4 py-2.5" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 ml-1">เลขตัวถัง (Chassis No.)</label>
                    <input value={saleForm.chassisNo} onChange={e => setSaleForm(p => ({...p, chassisNo: e.target.value}))} placeholder="ระบุเลขถัง" className="w-full rounded-xl border border-gray-200 px-4 py-2.5 font-mono" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 ml-1">เลขเครื่องยนต์ (Engine No.)</label>
                    <input value={saleForm.engineNo} onChange={e => setSaleForm(p => ({...p, engineNo: e.target.value}))} placeholder="ระบุเลขเครื่อง" className="w-full rounded-xl border border-gray-200 px-4 py-2.5 font-mono" />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
                  <TbCreditCard className="text-primary-600" /> วิธีการชำระเงิน
                </h2>
                <div className="flex gap-4 p-1 bg-gray-50 rounded-xl w-fit">
                  <button 
                    onClick={() => setSaleForm(p => ({...p, paymentMethod: 'cash'}))}
                    className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${saleForm.paymentMethod === 'cash' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'}`}
                  >
                    เงินสด
                  </button>
                  <button 
                    onClick={() => setSaleForm(p => ({...p, paymentMethod: 'installment'}))}
                    className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${saleForm.paymentMethod === 'installment' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'}`}
                  >
                    ขายผ่อน
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mt-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 ml-1">ราคาขายสุทธิ</label>
                    <input type="number" value={saleForm.price} onChange={e => setSaleForm(p => ({...p, price: Number(e.target.value)}))} className="w-full rounded-xl border border-gray-200 px-4 py-2.5" />
                  </div>
                  {saleForm.paymentMethod === 'installment' && (
                    <>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">เงินดาวน์</label>
                        <input type="number" value={saleForm.downPayment} onChange={e => setSaleForm(p => ({...p, downPayment: Number(e.target.value)}))} className="w-full rounded-xl border border-gray-200 px-4 py-2.5" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">จำนวนงวด</label>
                        <select value={saleForm.installments} onChange={e => setSaleForm(p => ({...p, installments: Number(e.target.value)}))} className="w-full rounded-xl border border-gray-200 px-4 py-2.5">
                          <option value={12}>12 งวด</option>
                          <option value={18}>18 งวด</option>
                          <option value={24}>24 งวด</option>
                          <option value={36}>36 งวด</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">อัตราดอกเบี้ย (%)</label>
                        <input type="number" step="0.01" value={saleForm.interestRate} onChange={e => setSaleForm(p => ({...p, interestRate: Number(e.target.value)}))} className="w-full rounded-xl border border-gray-200 px-4 py-2.5" />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4 animate-fadeIn">
                <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
                  <TbGift className="text-primary-600" /> โปรโมชันและของแถม
                </h2>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 ml-1">เลือกแคมเปญโปรโมชัน</label>
                  <select 
                    value={saleForm.promotionId} 
                    onChange={e => setSaleForm(p => ({...p, promotionId: e.target.value}))}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
                  >
                    <option value="">ไม่ใช้โปรโมชัน</option>
                    {promotionOptions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>

                <div className="mt-6 space-y-4">
                  <p className="text-sm font-bold text-gray-700">รายการของแถม (เลือกใส่ทีละอัน)</p>
                  <div className="flex gap-2">
                    <select 
                      value={tempGiftCode} 
                      onChange={e => setTempGiftCode(e.target.value)}
                      className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5"
                    >
                      <option value="">เลือกของแถมที่จะแจก</option>
                      {giftStockOptions.map(g => <option key={g.code} value={g.code}>{g.name} ({g.code})</option>)}
                    </select>
                    <input 
                      type="number" 
                      min={1} 
                      value={tempGiftQty} 
                      onChange={e => setTempGiftQty(Number(e.target.value) || 1)} 
                      className="w-20 rounded-xl border border-gray-200 px-3 py-2.5" 
                    />
                    <button 
                      onClick={addGift}
                      className="rounded-xl bg-primary-600 px-4 py-2.5 text-white hover:bg-primary-700 active:scale-95"
                    >
                      <TbPlus size={20} />
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 text-gray-600">
                        <tr>
                          <th className="px-4 py-3 font-bold">ของแถม</th>
                          <th className="px-4 py-3 font-bold">จำนวน</th>
                          <th className="px-4 py-3 text-right">จัดการ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {saleForm.selectedGifts.length === 0 ? (
                          <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-400 italic">ยังไม่ได้เลือกของแถม</td></tr>
                        ) : (
                          saleForm.selectedGifts.map(g => (
                            <tr key={g.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <p className="font-bold text-gray-800">{g.name}</p>
                                <p className="text-xs text-gray-500">{g.code}</p>
                              </td>
                              <td className="px-4 py-3 font-bold text-primary-600">{g.qty}</td>
                              <td className="px-4 py-3 text-right">
                                <button onClick={() => removeGift(g.id)} className="text-red-400 hover:text-red-600 p-2"><TbTrash size={18} /></button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6 animate-fadeIn">
                <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800">
                  <TbFileCheck className="text-primary-600" /> ตรวจสอบข้อมูลการขาย
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-3 rounded-xl bg-gray-50 p-4 border border-gray-100">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">ข้อมูลทั่วไป</h3>
                    <p className="text-sm"><strong>ลูกค้า:</strong> {saleForm.customerName}</p>
                    <p className="text-sm"><strong>รถที่ขาย:</strong> {saleForm.model} ({saleForm.color})</p>
                    <p className="text-sm font-mono text-xs"><strong>เลขถัง:</strong> {saleForm.chassisNo}</p>
                    <p className="text-sm font-mono text-xs"><strong>เลขเครื่อง:</strong> {saleForm.engineNo}</p>
                  </div>
                  <div className="space-y-3 rounded-xl bg-gray-50 p-4 border border-gray-100">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">ข้อมูลการเงิน</h3>
                    <p className="text-sm"><strong>วิธีชำระ:</strong> {saleForm.paymentMethod === 'cash' ? 'เงินสด' : 'ขายผ่อน'}</p>
                    <p className="text-sm text-lg font-black text-primary-600"><strong>ราคาสุทธิ:</strong> {saleForm.price.toLocaleString()} .-</p>
                    {saleForm.paymentMethod === 'installment' && (
                      <p className="text-xs text-gray-500">ดาวน์ {saleForm.downPayment.toLocaleString()} | {saleForm.installments} งวด</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">รายการของแถมที่จะตัดสต๊อก</h3>
                  <div className="flex flex-wrap gap-2">
                    {saleForm.selectedGifts.map(g => (
                      <span key={g.id} className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700 border border-primary-100">
                        {g.name} x {g.qty}
                      </span>
                    ))}
                    {saleForm.selectedGifts.length === 0 && <span className="text-xs text-gray-400">ไม่มีของแถม</span>}
                  </div>
                </div>
                
                <div className="rounded-xl border border-primary-100 bg-primary-50 p-4 text-sm text-primary-800 italic">
                  * เมื่อบันทึก ระบบจะตัดสต๊อกรถเลขถัง {saleForm.chassisNo} และตัดสต๊อกของแถมตามจำนวนที่ระบุทันที
                </div>
              </div>
            )}

            <div className="mt-10 flex items-center justify-between border-t border-gray-50 pt-6">
              {step > 1 ? (
                <button onClick={prevStep} className="flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-gray-800 px-4 py-2 rounded-xl transition-all">
                  <TbChevronLeft /> ย้อนกลับ
                </button>
              ) : <div />}
              
              {step < 4 ? (
                <button onClick={nextStep} className="flex items-center gap-2 rounded-xl bg-primary-600 px-8 py-3 font-bold text-white hover:bg-primary-700 shadow-lg shadow-primary-100 active:scale-95 transition-all">
                  ถัดไป <TbChevronRight />
                </button>
              ) : (
                <button onClick={submitSale} className="flex items-center gap-2 rounded-xl bg-green-600 px-10 py-3 font-bold text-white hover:bg-green-700 shadow-lg shadow-green-100 active:scale-95 transition-all">
                  <TbFileCheck /> บันทึกการขายและพิมพ์เอกสาร
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar / History Area */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-bold text-gray-700 flex items-center gap-2">
              <TbPrinter className="text-gray-400" /> ประวัติการขายล่าสุด
            </h3>
            <div className="space-y-3">
              {history.length === 0 ? (
                <div className="py-10 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  <p className="text-xs text-gray-400">ยังไม่มีรายการขายในเซสชันนี้</p>
                </div>
              ) : (
                history.map(item => (
                  <div key={item.id} className="rounded-xl border border-gray-50 bg-white p-3 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-xs font-bold text-primary-600">{item.docNo}</p>
                      <span className="text-[10px] text-gray-400">{item.saleDate}</span>
                    </div>
                    <p className="text-sm font-bold text-gray-800 truncate">{item.customerName}</p>
                    <p className="text-xs text-gray-500 truncate">{item.model}</p>
                    <div className="mt-2 flex items-center justify-between border-t border-gray-50 pt-2">
                       <p className="text-xs font-black text-gray-900">{item.totalAmount.toLocaleString()} .-</p>
                       <button className="text-primary-600 hover:bg-primary-50 p-1.5 rounded-lg transition-colors"><TbPrinter size={16} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ProductSalesPage;
