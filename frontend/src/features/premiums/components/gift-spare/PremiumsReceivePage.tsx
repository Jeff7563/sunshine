/**
 * หน้า "รับของแถมเข้าสต๊อก"
 * ทำหน้าที่จัดการแบบฟอร์มการรับสินค้าของแถมและอะไหล่เข้าสู่คลังสินค้า พร้อมระบบบันทึกข้อมูลและสรุปรายการล่าสุด
 */
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { TbTruckDelivery, TbHistory } from 'react-icons/tb';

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

const PremiumsReceivePage = () => {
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
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลรับของแถมให้ครบถ้วน', 'warning');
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

        void Swal.fire('สำเร็จ', 'บันทึกรับของแถมเรียบร้อย', 'success');
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                        <TbTruckDelivery size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-800">รับของแถมเข้าสต๊อก</h2>
                        <p className="mt-1 text-sm text-gray-500">บันทึกรายการของแถม/อะไหล่เข้าคลังสินค้า</p>
                    </div>
                </div>
            </section>

            {/* Form Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-sm font-bold text-gray-700">ฟอร์มรับสินค้า</h3>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 ml-1">เลขที่เอกสารรับ</label>
                        <input 
                            value={form.docNo} 
                            onChange={(e) => setForm((p) => ({ ...p, docNo: e.target.value }))} 
                            placeholder="ระบุเลขที่เอกสาร" 
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" 
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 ml-1">วันที่รับ</label>
                        <input 
                            type="date" 
                            value={form.receiveDate} 
                            onChange={(e) => setForm((p) => ({ ...p, receiveDate: e.target.value }))} 
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" 
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 ml-1">ผู้จำหน่าย</label>
                        <input 
                            value={form.supplier} 
                            onChange={(e) => setForm((p) => ({ ...p, supplier: e.target.value }))} 
                            placeholder="ระบุชื่อผู้จำหน่าย" 
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" 
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 ml-1">รหัสสินค้า</label>
                        <input 
                            value={form.productCode} 
                            onChange={(e) => setForm((p) => ({ ...p, productCode: e.target.value }))} 
                            placeholder="ระบุรหัสสินค้า/ของแถม" 
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" 
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 ml-1">จำนวนรับ</label>
                        <input 
                            type="number" 
                            min={1} 
                            value={form.qty} 
                            onChange={(e) => setForm((p) => ({ ...p, qty: Number(e.target.value) || 1 }))} 
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" 
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 ml-1">คลังที่รับเข้า</label>
                        <input 
                            value={form.warehouse} 
                            onChange={(e) => setForm((p) => ({ ...p, warehouse: e.target.value }))} 
                            placeholder="ระบุชื่อคลังสินค้า" 
                            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" 
                        />
                    </div>
                    <div className="md:col-start-3 flex items-end">
                        <button 
                            onClick={submitReceive} 
                            className="w-full rounded-xl bg-primary-600 px-6 py-3 font-bold text-white hover:bg-primary-700 shadow-lg shadow-primary-200 active:scale-95 transition-all"
                        >
                            บันทึกรับสินค้า
                        </button>
                    </div>
                </div>
            </section>

            {/* List Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <TbHistory className="text-gray-400" />
                        <h3 className="text-sm font-bold text-gray-700">สรุปล่าสุด</h3>
                    </div>
                    <div className="px-3 py-1 bg-gray-50 rounded-lg text-xs font-bold text-gray-500 border border-gray-100">
                        จำนวนรับทั้งหมด: <span className="text-primary-600 ml-1">{totalQty.toLocaleString('th-TH')}</span>
                    </div>
                </div>
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-4 font-bold">เลขที่เอกสาร</th>
                                <th className="px-4 py-4 font-bold">วันที่รับ</th>
                                <th className="px-4 py-4 font-bold">ผู้จำหน่าย</th>
                                <th className="px-4 py-4 font-bold">สินค้า</th>
                                <th className="px-4 py-4 font-bold text-right">จำนวน</th>
                                <th className="px-4 py-4 font-bold">คลัง</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-gray-700">
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center text-gray-400 italic">ยังไม่มีข้อมูลรับสินค้า</td>
                                </tr>
                            ) : (
                                records.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-4 py-4 font-medium text-gray-900">{item.docNo}</td>
                                        <td className="px-4 py-4">{item.receiveDate}</td>
                                        <td className="px-4 py-4">{item.supplier}</td>
                                        <td className="px-4 py-4">{item.productCode}</td>
                                        <td className="px-4 py-4 text-right font-bold text-primary-600">{item.qty}</td>
                                        <td className="px-4 py-4">{item.warehouse}</td>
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

export default PremiumsReceivePage;
