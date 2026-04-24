/**
 * หน้า "โปรโมชันการขาย"
 * ทำหน้าที่จัดการการตั้งค่าโปรโมชันส่วนลดและของแถม และบันทึกประวัติการใช้โปรโมชันในการขาย
 */
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';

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
const branchOptions = ['ทุกสาขา', 'สาขากรุงเทพ', 'สาขาเชียงใหม่', 'สาขาขอนแก่น'];
const customerGroupOptions = ['ทุกกลุ่ม', 'ลูกค้าทั่วไป', 'VIP', 'ตัวแทน'];

const today = new Date().toISOString().split('T')[0] ?? '';

const SalesPromotionPage = () => {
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

  const [promotions, setPromotions] = useState<PromotionConfig[]>([]);

  const [saleForm, setSaleForm] = useState({
    promotionId: 0,
    saleDocNo: '',
    saleAmount: 0,
    giftQty: 0,
    saleDate: today,
  });
  const [saleRecords, setSaleRecords] = useState<PromotionSaleRecord[]>([]);

  const toggleProduct = (code: string) => {
    setForm((prev) => ({
      ...prev,
      products: prev.products.includes(code)
        ? prev.products.filter((item) => item !== code)
        : [...prev.products, code],
    }));
  };

  const submitPromotion = () => {
    if (!form.name || form.products.length === 0 || !form.startDate || !form.endDate) {
      void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลโปรโมชันให้ครบถ้วน', 'warning');
      return;
    }

    if (form.endDate < form.startDate) {
      void Swal.fire('ช่วงเวลาไม่ถูกต้อง', 'วันสิ้นสุดต้องมากกว่าหรือเท่ากับวันเริ่มต้น', 'warning');
      return;
    }

    if (form.type === 'discount' && (form.discountPercent <= 0 || form.discountPercent > 100)) {
      void Swal.fire('ส่วนลดไม่ถูกต้อง', 'ลดราคา % ต้องอยู่ระหว่าง 1 - 100', 'warning');
      return;
    }

    setPromotions((prev) => [
      {
        id: Date.now(),
        ...form,
      },
      ...prev,
    ]);

    setForm({
      name: '',
      type: 'discount',
      discountPercent: 0,
      minPurchase: 0,
      startDate: today,
      endDate: today,
      products: [],
      branch: 'ทุกสาขา',
      customerGroup: 'ทุกกลุ่ม',
    });

    void Swal.fire('สำเร็จ', 'ตั้งค่าโปรโมชันใหม่เรียบร้อย', 'success');
  };

  const submitPromotionSale = () => {
    if (!saleForm.promotionId || !saleForm.saleDocNo || saleForm.saleAmount <= 0) {
      void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลการขายที่ใช้โปรโมชันให้ครบ', 'warning');
      return;
    }

    setSaleRecords((prev) => [
      {
        id: Date.now(),
        ...saleForm,
      },
      ...prev,
    ]);

    setSaleForm({
      promotionId: 0,
      saleDocNo: '',
      saleAmount: 0,
      giftQty: 0,
      saleDate: today,
    });

    void Swal.fire('สำเร็จ', 'บันทึกการขายที่ใช้โปรโมชันเรียบร้อย', 'success');
  };

  const totalPromoSales = useMemo(
    () => saleRecords.reduce((sum, item) => sum + item.saleAmount, 0),
    [saleRecords]
  );

  const totalGiftQty = useMemo(
    () => saleRecords.reduce((sum, item) => sum + item.giftQty, 0),
    [saleRecords]
  );

  const joinedProducts = useMemo(() => {
    const codes = new Set<string>();
    promotions.forEach((promo) => promo.products.forEach((code) => codes.add(code)));
    return Array.from(codes);
  }, [promotions]);

  const getPromotionTypeLabel = (type: PromotionType) => {
    if (type === 'discount') return 'ลดราคา %';
    if (type === 'buy-gift') return 'ซื้อครบแถม';
    return 'ซื้อ 2 แถม 1';
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-black text-gray-800">โปรโมชันการขาย (ของแถม + สินค้า)</h1>
        <p className="mt-1 text-sm text-gray-500">ตั้งค่าโปรโมชัน, บันทึกการขายที่ใช้โปรโมชัน และดูรายงานผลรวม</p>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-gray-700">ตั้งค่าโปรโมชันใหม่</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="ชื่อโปรโมชัน"
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <select
            value={form.type}
            onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as PromotionType }))}
            className="rounded-lg border border-gray-200 px-3 py-2"
          >
            <option value="discount">ลดราคา %</option>
            <option value="buy-gift">ซื้อครบแถม</option>
            <option value="buy2get1">ซื้อ 2 แถม 1</option>
          </select>

          <input
            type="number"
            min={0}
            max={100}
            value={form.discountPercent}
            onChange={(e) => setForm((prev) => ({ ...prev, discountPercent: Number(e.target.value) || 0 }))}
            placeholder="ลดราคา %"
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <input
            type="date"
            value={form.startDate}
            onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <input
            type="number"
            min={0}
            value={form.minPurchase}
            onChange={(e) => setForm((prev) => ({ ...prev, minPurchase: Number(e.target.value) || 0 }))}
            placeholder="ซื้อขั้นต่ำ"
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <select
            value={form.branch}
            onChange={(e) => setForm((prev) => ({ ...prev, branch: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2"
          >
            {branchOptions.map((branch) => (
              <option key={branch} value={branch}>{branch}</option>
            ))}
          </select>

          <select
            value={form.customerGroup}
            onChange={(e) => setForm((prev) => ({ ...prev, customerGroup: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2"
          >
            {customerGroupOptions.map((group) => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>

          <button
            onClick={submitPromotion}
            className="rounded-lg bg-primary-600 px-4 py-2 font-bold text-white hover:bg-primary-700"
          >
            บันทึกโปรโมชัน
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-gray-100 p-4">
          <p className="mb-2 text-sm font-bold text-gray-700">เลือกสินค้าที่เข้าร่วมโปรโมชัน</p>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {productOptions.map((code) => (
              <label key={code} className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.products.includes(code)}
                  onChange={() => toggleProduct(code)}
                />
                <span>{code}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-gray-700">บันทึกการขายที่ใช้โปรโมชัน</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <select
            value={saleForm.promotionId}
            onChange={(e) => setSaleForm((prev) => ({ ...prev, promotionId: Number(e.target.value) || 0 }))}
            className="rounded-lg border border-gray-200 px-3 py-2"
          >
            <option value={0}>เลือกโปรโมชัน</option>
            {promotions.map((promo) => (
              <option key={promo.id} value={promo.id}>{promo.name} ({getPromotionTypeLabel(promo.type)})</option>
            ))}
          </select>

          <input
            value={saleForm.saleDocNo}
            onChange={(e) => setSaleForm((prev) => ({ ...prev, saleDocNo: e.target.value }))}
            placeholder="เลขที่เอกสารขาย"
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <input
            type="date"
            value={saleForm.saleDate}
            onChange={(e) => setSaleForm((prev) => ({ ...prev, saleDate: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <input
            type="number"
            min={0}
            value={saleForm.saleAmount}
            onChange={(e) => setSaleForm((prev) => ({ ...prev, saleAmount: Number(e.target.value) || 0 }))}
            placeholder="ยอดขาย"
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <input
            type="number"
            min={0}
            value={saleForm.giftQty}
            onChange={(e) => setSaleForm((prev) => ({ ...prev, giftQty: Number(e.target.value) || 0 }))}
            placeholder="จำนวนของแถม"
            className="rounded-lg border border-gray-200 px-3 py-2"
          />

          <button
            onClick={submitPromotionSale}
            className="rounded-lg bg-primary-600 px-4 py-2 font-bold text-white hover:bg-primary-700"
          >
            บันทึกการขายโปรโมชัน
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-gray-800">
          <span className="p-1.5 bg-primary-50 rounded-lg text-primary-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
          </span>
          รายงานผลโปรโมชัน
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-primary-100 bg-primary-50 p-4">
            <p className="text-sm font-semibold text-primary-700">ยอดขายจากโปรโมชัน</p>
            <p className="text-2xl font-black text-primary-700">{totalPromoSales.toLocaleString('th-TH')}</p>
          </div>
          <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
            <p className="text-sm font-semibold text-orange-700">จำนวนของแถมรวม</p>
            <p className="text-2xl font-black text-orange-700">{totalGiftQty.toLocaleString('th-TH')}</p>
          </div>
          <div className="rounded-xl border border-primary-100 bg-primary-50 p-4">
            <p className="text-sm font-semibold text-primary-700">สินค้าที่เข้าร่วม</p>
            <p className="text-2xl font-black text-primary-700">{joinedProducts.length}</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-gray-100 p-4">
          <p className="mb-2 text-sm font-bold text-gray-700">รายการสินค้าที่เข้าร่วมโปรโมชันทั้งหมด</p>
          {joinedProducts.length === 0 ? (
            <p className="text-sm text-gray-400">ยังไม่มีสินค้าเข้าร่วมโปรโมชัน</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {joinedProducts.map((code) => (
                <span key={code} className="rounded-full bg-primary-50 border border-primary-100 px-3 py-1 text-xs text-primary-700 font-medium">{code}</span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promotion List Table */}
      <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
           <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">รายการโปรโมชันที่ตั้งค่าไว้</h2>
           <span className="px-2 py-1 bg-primary-100 text-primary-700 text-[10px] font-bold rounded-md">{promotions.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white text-gray-600 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 font-bold">ชื่อโปรโมชัน</th>
                <th className="px-6 py-3 font-bold">ประเภท</th>
                <th className="px-6 py-3 font-bold">ช่วงเวลา</th>
                <th className="px-6 py-3 font-bold">เงื่อนไข</th>
                <th className="px-6 py-3 font-bold">สาขา/กลุ่ม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {promotions.length === 0 ? (
                <tr>
                   <td colSpan={5} className="px-6 py-10 text-center text-gray-400 italic">ไม่มีข้อมูลโปรโมชัน</td>
                </tr>
              ) : (
                promotions.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-800">{p.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-primary-50 text-primary-700 rounded-md text-xs font-medium">
                        {getPromotionTypeLabel(p.type)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{p.startDate} - {p.endDate}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {p.type === 'discount' ? `ลด ${p.discountPercent}%` : ''}
                      {p.minPurchase > 0 ? ` ซื้อขั้นต่ำ ${p.minPurchase.toLocaleString()}.-` : 'ไม่มีขั้นต่ำ'}
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">
                       <p>{p.branch}</p>
                       <p className="text-primary-500">{p.customerGroup}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default SalesPromotionPage;
