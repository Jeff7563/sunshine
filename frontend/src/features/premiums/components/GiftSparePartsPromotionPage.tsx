import { useMemo, useState } from 'react';
import { TbCirclePlus, TbCopyPlus, TbDiscount2, TbGift, TbTrash } from 'react-icons/tb';

type PromotionLine = {
    id: string;
    productCode: string;
    productName: string;
    qty: number;
    unitPrice: number;
    discountPercent: number;
    giftPartCode: string;
    giftPartName: string;
    giftQty: number;
    note: string;
};

const createLine = (): PromotionLine => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    productCode: '',
    productName: '',
    qty: 1,
    unitPrice: 0,
    discountPercent: 0,
    giftPartCode: '',
    giftPartName: '',
    giftQty: 1,
    note: '',
});

const GiftSparePartsPromotionPage = () => {
    const [promotionName, setPromotionName] = useState('โปรโมชันของแถมอะไหล่เพิ่ม');
    const [campaignCode, setCampaignCode] = useState('PRM-SPARE-001');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [status, setStatus] = useState<'draft' | 'active' | 'paused'>('draft');
    const [lines, setLines] = useState<PromotionLine[]>([createLine()]);

    const updateLine = <K extends keyof PromotionLine>(
        lineId: string,
        field: K,
        value: PromotionLine[K]
    ) => {
        setLines((prev) =>
            prev.map((line) => (line.id === lineId ? { ...line, [field]: value } : line))
        );
    };

    const addLine = () => setLines((prev) => [...prev, createLine()]);

    const duplicateLine = (lineId: string) => {
        setLines((prev) => {
            const target = prev.find((line) => line.id === lineId);
            if (!target) return prev;
            const copied: PromotionLine = {
                ...target,
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            };
            return [...prev, copied];
        });
    };

    const removeLine = (lineId: string) => {
        setLines((prev) => {
            if (prev.length === 1) return prev;
            return prev.filter((line) => line.id !== lineId);
        });
    };

    const summary = useMemo(() => {
        const subtotal = lines.reduce((sum, line) => sum + line.qty * line.unitPrice, 0);
        const discount = lines.reduce(
            (sum, line) => sum + (line.qty * line.unitPrice * line.discountPercent) / 100,
            0
        );
        const estimatedTotal = Math.max(0, subtotal - discount);
        const giftCount = lines.reduce((sum, line) => sum + line.giftQty, 0);
        return { subtotal, discount, estimatedTotal, giftCount };
    }, [lines]);

    const handleSaveDraft = () => {
        const payload = {
            campaignCode,
            promotionName,
            startDate,
            endDate,
            status,
            lines,
        };
        // ใช้ console เพื่อจำลอง payload จนกว่าจะเชื่อม API จริง
        console.log('save-promotion-draft', payload);
        window.alert('บันทึกร่างโปรโมชั่นเรียบร้อย');
    };

    return (
        <div className="mx-auto max-w-[1600px] space-y-6 p-6">
            <header className="rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 p-6 text-white shadow-lg">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                            <TbGift size={14} /> Promotions
                        </div>
                        <h1 className="mt-3 text-2xl font-bold md:text-3xl">หน้าโปรโมชั่นของแถมอะไหล่เพิ่ม</h1>
                        <p className="mt-1 text-sm text-orange-50">
                            เพิ่มช่องสินค้าได้ไม่จำกัด พร้อมกำหนดของแถมต่อรายการ และคำนวณยอดประมาณการอัตโนมัติ
                        </p>
                    </div>
                    <div className="rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-right">
                        <div className="text-xs text-orange-100">จำนวนรายการสินค้า</div>
                        <div className="text-2xl font-bold">{lines.length}</div>
                    </div>
                </div>
            </header>

            <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <label className="space-y-1">
                        <span className="text-sm font-medium text-zinc-700">รหัสแคมเปญ</span>
                        <input
                            value={campaignCode}
                            onChange={(e) => setCampaignCode(e.target.value)}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                            placeholder="เช่น PRM-SPARE-001"
                        />
                    </label>

                    <label className="space-y-1 md:col-span-2">
                        <span className="text-sm font-medium text-zinc-700">ชื่อโปรโมชั่น</span>
                        <input
                            value={promotionName}
                            onChange={(e) => setPromotionName(e.target.value)}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                            placeholder="ชื่อโปรโมชั่น"
                        />
                    </label>

                    <label className="space-y-1">
                        <span className="text-sm font-medium text-zinc-700">สถานะ</span>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as 'draft' | 'active' | 'paused')}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                        >
                            <option value="draft">Draft</option>
                            <option value="active">Active</option>
                            <option value="paused">Paused</option>
                        </select>
                    </label>

                    <label className="space-y-1">
                        <span className="text-sm font-medium text-zinc-700">วันที่เริ่ม</span>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                        />
                    </label>

                    <label className="space-y-1">
                        <span className="text-sm font-medium text-zinc-700">วันที่สิ้นสุด</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                        />
                    </label>
                </div>
            </section>

            <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-zinc-900">รายละเอียดสินค้าในโปรโมชั่น</h2>
                        <p className="text-sm text-zinc-500">รองรับการเพิ่มช่องสินค้าและของแถมแบบหลายรายการ</p>
                    </div>

                    <button
                        type="button"
                        onClick={addLine}
                        className="inline-flex items-center gap-2 rounded-xl border border-orange-500 bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                    >
                        <TbCirclePlus size={18} /> เพิ่มช่องสินค้า
                    </button>
                </div>

                <div className="space-y-3">
                    {lines.map((line, index) => (
                        <div key={line.id} className="rounded-xl border border-zinc-200 p-4">
                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-zinc-800">รายการที่ {index + 1}</h3>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => duplicateLine(line.id)}
                                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
                                    >
                                        <TbCopyPlus size={14} /> คัดลอก
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removeLine(line.id)}
                                        disabled={lines.length === 1}
                                        className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <TbTrash size={14} /> ลบ
                                    </button>
                                </div>
                            </div>

                            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
                                <input
                                    value={line.productCode}
                                    onChange={(e) => updateLine(line.id, 'productCode', e.target.value)}
                                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                                    placeholder="รหัสสินค้า"
                                />
                                <input
                                    value={line.productName}
                                    onChange={(e) => updateLine(line.id, 'productName', e.target.value)}
                                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm lg:col-span-2"
                                    placeholder="ชื่อสินค้า"
                                />
                                <input
                                    type="number"
                                    min={1}
                                    value={line.qty}
                                    onChange={(e) => updateLine(line.id, 'qty', Number(e.target.value || 0))}
                                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                                    placeholder="จำนวน"
                                />
                                <input
                                    type="number"
                                    min={0}
                                    value={line.unitPrice}
                                    onChange={(e) => updateLine(line.id, 'unitPrice', Number(e.target.value || 0))}
                                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                                    placeholder="ราคาต่อหน่วย"
                                />
                            </div>

                            <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
                                <input
                                    value={line.giftPartCode}
                                    onChange={(e) => updateLine(line.id, 'giftPartCode', e.target.value)}
                                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                                    placeholder="รหัสอะไหล่ของแถม"
                                />
                                <input
                                    value={line.giftPartName}
                                    onChange={(e) => updateLine(line.id, 'giftPartName', e.target.value)}
                                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm lg:col-span-2"
                                    placeholder="ชื่ออะไหล่ของแถม"
                                />
                                <input
                                    type="number"
                                    min={0}
                                    value={line.giftQty}
                                    onChange={(e) => updateLine(line.id, 'giftQty', Number(e.target.value || 0))}
                                    className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                                    placeholder="จำนวนของแถม"
                                />
                                <div className="relative">
                                    <TbDiscount2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={line.discountPercent}
                                        onChange={(e) => updateLine(line.id, 'discountPercent', Number(e.target.value || 0))}
                                        className="w-full rounded-lg border border-zinc-300 py-2 pl-9 pr-3 text-sm"
                                        placeholder="ส่วนลด %"
                                    />
                                </div>
                            </div>

                            <textarea
                                value={line.note}
                                onChange={(e) => updateLine(line.id, 'note', e.target.value)}
                                className="mt-3 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                                rows={2}
                                placeholder="หมายเหตุของรายการนี้ (ถ้ามี)"
                            />
                        </div>
                    ))}
                </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="text-xs text-zinc-500">ยอดก่อนหักส่วนลด</div>
                    <div className="mt-2 text-xl font-bold text-zinc-900">฿{summary.subtotal.toLocaleString('th-TH')}</div>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="text-xs text-zinc-500">ส่วนลดรวม</div>
                    <div className="mt-2 text-xl font-bold text-rose-600">-฿{summary.discount.toLocaleString('th-TH')}</div>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="text-xs text-zinc-500">ยอดประมาณการหลังส่วนลด</div>
                    <div className="mt-2 text-xl font-bold text-emerald-600">฿{summary.estimatedTotal.toLocaleString('th-TH')}</div>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="text-xs text-zinc-500">จำนวนของแถมทั้งหมด</div>
                    <div className="mt-2 text-xl font-bold text-zinc-900">{summary.giftCount.toLocaleString('th-TH')} ชิ้น</div>
                </div>
            </section>

            <div className="flex flex-wrap justify-end gap-3 pb-2">
                <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                    บันทึกร่าง
                </button>
                <button
                    type="button"
                    onClick={() => setStatus('active')}
                    className="rounded-xl border border-emerald-600 bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                    เปิดใช้งานโปรโมชั่น
                </button>
            </div>
        </div>
    );
};

export default GiftSparePartsPromotionPage;