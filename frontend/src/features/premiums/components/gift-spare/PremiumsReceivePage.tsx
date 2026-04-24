import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { TbTruckDelivery, TbHistory, TbBox, TbTools, TbFileText } from 'react-icons/tb';
import { FaBoxOpen } from 'react-icons/fa';

const PremiumsReceivePage = () => {
    const [records, setRecords] = useState<any[]>([]);

    const submitReceive = () => {
        void Swal.fire({
            title: 'สำเร็จ',
            text: 'บันทึกรับสินค้าเรียบร้อย',
            icon: 'success',
            position: 'top',
        });
        // Mock add record
        setRecords(prev => [{
            id: Date.now(),
            docNo: '99IP-260400042',
            receiveDate: '11/04/2026',
            supplier: 'บริษัท ไทยฮอนด้า จำกัด',
            productCode: 'GF-0001',
            qty: 1,
            warehouse: 'RT'
        }, ...prev]);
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
                        <h2 className="text-2xl font-black text-gray-800">บันทึกรับสินค้าเข้าสต็อกปกติ</h2>
                        <p className="mt-1 text-sm text-gray-500">บันทึกรายการของแถม/อะไหล่เข้าคลังสินค้า</p>
                    </div>
                </div>
            </section>

            {/* Form Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Column 1 */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">สาขาที่รับสินค้า</label>
                                <div className="flex-1 flex gap-1">
                                    <input type="text" defaultValue="RT" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                    <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">เลขที่ P/O</label>
                                <div className="flex-1 flex gap-1">
                                    <input type="text" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                    <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">พนักงานรับ</label>
                                <div className="flex-1 flex gap-1">
                                    <input type="text" defaultValue="SP137" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                    <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">เลขที่ใบส่งของ</label>
                                <input type="text" defaultValue="2604027714" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">เลขที่ใบกำกับ</label>
                                <input type="text" defaultValue="2604027714-SS" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">เครดิต</label>
                                <div className="flex-1 flex items-center gap-2">
                                    <input type="number" defaultValue="0" className="w-20 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white text-right" />
                                    <span className="text-xs font-bold text-gray-600">วัน</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">% ส่วนลด</label>
                                <input type="number" defaultValue="0.00" className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white text-right" />
                            </div>
                            <div className="flex items-start gap-2 mt-4">
                                <label className="w-32 text-right text-xs font-bold text-gray-600 pt-2">หมายเหตุ</label>
                                <textarea rows={4} className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white resize-none"></textarea>
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">วันที่รับสินค้า</label>
                                <input type="date" defaultValue="2026-04-11" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">รหัสเจ้าหนี้</label>
                                <div className="flex-1 flex gap-1">
                                    <input type="text" defaultValue="P089" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                    <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">เอกสารอ้างอิง</label>
                                <input type="text" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">วันที่ส่งของ</label>
                                <input type="date" defaultValue="2026-04-11" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">วันที่ใบกำกับ</label>
                                <input type="date" defaultValue="2026-04-09" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">วันที่รับใบกำกับ</label>
                                <input type="date" defaultValue="2026-04-11" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">วัน DUE</label>
                                <input type="date" defaultValue="2026-04-11" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-32 text-right text-xs font-bold text-gray-600">อัตราภาษี</label>
                                <input type="number" defaultValue="7.00" className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white text-right" />
                            </div>
                        </div>

                        {/* Column 3 */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <label className="w-24 text-right text-xs font-bold text-gray-600">เลขที่ใบรับ</label>
                                <div className="flex-1 flex gap-1">
                                    <input type="text" defaultValue="99IP-260400042" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-bold text-red-600 focus:border-primary-500 outline-none bg-white" />
                                    <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <input type="text" defaultValue="บริษัท ไทยฮอนด้า จำกัด (สาขาที่ 0000)" readOnly className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm outline-none bg-gray-100 text-gray-700" />
                            </div>

                            <div className="border border-gray-300 rounded-lg p-3 bg-white mt-2">
                                <p className="text-xs font-bold text-gray-600 mb-2 -mt-5 bg-white inline-block px-1 ml-2">ประเภทการชำระ</p>
                                <div className="flex items-center gap-6 justify-center">
                                    <label className="flex items-center gap-2 text-sm text-gray-700">
                                        <input type="radio" name="paymentType" value="cash" className="w-4 h-4 text-primary-600" />
                                        เงินสด
                                    </label>
                                    <label className="flex items-center gap-2 text-sm text-gray-700">
                                        <input type="radio" name="paymentType" value="credit" defaultChecked className="w-4 h-4 text-primary-600" />
                                        เครดิต
                                    </label>
                                </div>
                            </div>

                            <div className="border border-gray-300 rounded-lg p-3 bg-white mt-4">
                                <p className="text-xs font-bold text-gray-600 mb-2 -mt-5 bg-white inline-block px-1 ml-2">ป้อนจำนวนเงินแบบ</p>
                                <div className="flex items-center gap-6 justify-center">
                                    <label className="flex items-center gap-2 text-sm text-gray-700">
                                        <input type="radio" name="vatType" value="include" className="w-4 h-4 text-primary-600" />
                                        รวม VAT
                                    </label>
                                    <label className="flex items-center gap-2 text-sm text-gray-700">
                                        <input type="radio" name="vatType" value="exclude" defaultChecked className="w-4 h-4 text-primary-600" />
                                        แยก VAT
                                    </label>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mt-4 px-2">
                                <input type="checkbox" id="discountItems" defaultChecked className="w-4 h-4 text-primary-600 rounded border-gray-300" />
                                <label htmlFor="discountItems" className="text-sm font-medium text-gray-700">ส่วนลด Items เป็นบาท</label>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-8 pt-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between">
                        <div className="flex gap-2">
                            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white"><TbTools className="text-gray-600" /></button>
                            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white"><TbFileText className="text-gray-600" /></button>
                        </div>
                        <div className="flex gap-2">
                            <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                <span className="text-red-500 text-lg leading-none">+</span> เพิ่ม
                            </button>
                            <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                <span className="text-gray-400">ลบ</span>
                            </button>
                            <button className="px-6 py-2 border border-blue-300 rounded-lg hover:bg-blue-50 bg-white text-sm font-bold text-blue-700 flex items-center gap-2">
                                <span className="text-blue-500 font-bold">?</span> สอบถาม
                            </button>
                            <button onClick={submitReceive} className="px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm font-bold flex items-center gap-2 shadow-sm">
                                บันทึก
                            </button>
                            <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                <span className="text-red-500">∅</span> ยกเลิก
                            </button>
                            <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                <span className="text-blue-600">🚪</span> ออก
                            </button>
                        </div>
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
