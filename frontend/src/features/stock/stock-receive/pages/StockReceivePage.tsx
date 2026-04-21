import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';

interface ReceiveItem {
    id: number;
    docNo: string;
    receiveDate: string;
    supplier: string;
    productCode: string;
    qty: number;
    warehouse: string;
}

const today = new Date().toISOString().split('T')[0] ?? '';

const StockReceivePage = () => {
    const [form, setForm] = useState({
        docNo: '',
        receiveDate: today,
        supplier: '',
        productCode: '',
        qty: 1,
        warehouse: '',
    });
    const [records, setRecords] = useState<ReceiveItem[]>([]);

    const totalQty = useMemo(() => records.reduce((sum, item) => sum + item.qty, 0), [records]);

    const submitReceive = () => {
        if (!form.docNo || !form.supplier || !form.productCode || !form.warehouse || form.qty <= 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลรับสินค้าให้ครบถ้วน', 'warning');
            return;
        }

        setRecords((prev) => [
            {
                id: Date.now(),
                ...form,
            },
            ...prev,
        ]);

        setForm({
            docNo: '',
            receiveDate: today,
            supplier: '',
            productCode: '',
            qty: 1,
            warehouse: '',
        });

        void Swal.fire('สำเร็จ', 'บันทึกรับสินค้าเรียบร้อย', 'success');
    };

    return (
        <div className="space-y-6">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <h2 className="text-2xl font-black text-gray-800">รับสินค้าเข้าสต๊อก</h2>
                <p className="mt-1 text-sm text-gray-500">บันทึกรับสินค้าเข้าคลังและสรุปจำนวนรับล่าสุด</p>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-3 text-sm font-bold text-gray-700">ฟอร์มรับสินค้า</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <input value={form.docNo} onChange={(e) => setForm((p) => ({ ...p, docNo: e.target.value }))} placeholder="เลขที่เอกสารรับ" className="rounded-lg border border-gray-200 px-3 py-2" />
                    <input type="date" value={form.receiveDate} onChange={(e) => setForm((p) => ({ ...p, receiveDate: e.target.value }))} className="rounded-lg border border-gray-200 px-3 py-2" />
                    <input value={form.supplier} onChange={(e) => setForm((p) => ({ ...p, supplier: e.target.value }))} placeholder="ผู้จำหน่าย" className="rounded-lg border border-gray-200 px-3 py-2" />
                    <input value={form.productCode} onChange={(e) => setForm((p) => ({ ...p, productCode: e.target.value }))} placeholder="รหัสสินค้า" className="rounded-lg border border-gray-200 px-3 py-2" />
                    <input type="number" min={1} value={form.qty} onChange={(e) => setForm((p) => ({ ...p, qty: Number(e.target.value) || 1 }))} placeholder="จำนวนรับ" className="rounded-lg border border-gray-200 px-3 py-2" />
                    <input value={form.warehouse} onChange={(e) => setForm((p) => ({ ...p, warehouse: e.target.value }))} placeholder="คลังที่รับเข้า" className="rounded-lg border border-gray-200 px-3 py-2" />
                    <button onClick={submitReceive} className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 md:col-start-3">บันทึกรับสินค้า</button>
                </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-700">สรุปล่าสุด</h3>
                    <p className="text-sm text-gray-500">จำนวนรับทั้งหมด: {totalQty.toLocaleString('th-TH')}</p>
                </div>
                <div className="mt-3 overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-4 py-3 font-bold">เลขที่เอกสาร</th>
                                <th className="px-4 py-3 font-bold">วันที่รับ</th>
                                <th className="px-4 py-3 font-bold">ผู้จำหน่าย</th>
                                <th className="px-4 py-3 font-bold">สินค้า</th>
                                <th className="px-4 py-3 font-bold text-right">จำนวน</th>
                                <th className="px-4 py-3 font-bold">คลัง</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-gray-400">ยังไม่มีข้อมูลรับสินค้า</td>
                                </tr>
                            ) : (
                                records.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-gray-700">{item.docNo}</td>
                                        <td className="px-4 py-3 text-gray-700">{item.receiveDate}</td>
                                        <td className="px-4 py-3 text-gray-700">{item.supplier}</td>
                                        <td className="px-4 py-3 text-gray-700">{item.productCode}</td>
                                        <td className="px-4 py-3 text-right text-gray-700">{item.qty}</td>
                                        <td className="px-4 py-3 text-gray-700">{item.warehouse}</td>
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

export default StockReceivePage;
