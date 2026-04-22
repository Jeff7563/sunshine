import { FaCar, FaFileLines, FaDollarSign, FaFilter, FaWrench, FaClipboardList } from 'react-icons/fa6';

export interface VehicleStockData {
    chassis: string;
    license: string;
    refNo: string;
    customer: string;
    brand: string;
    model: string;
    color: string;
    year: string;
    status: string;
    price: string;
    tax: string;
    totalCost: string;
}

export interface LookupColumn {
    key: string;
    label: string;
}

interface ContentTabsProps {
    vehicleData: VehicleStockData;
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const mockRepairData: Array<{
    id: string;
    date: string;
    branch: string;
    cost: number;
    tax: number;
    total: number;
    staff: string;
    tech: string;
    status: string;
}> = [
    { id: 'JOB-2023-001', date: '15/10/2023', branch: '001 - สำนักงานใหญ่', cost: 1500, tax: 105, total: 1605, staff: 'พงศธร', tech: 'สมชาย', status: 'ปกติ' },
    { id: 'JOB-2023-005', date: '20/10/2023', branch: '002 - สาขาบางนา', cost: 3200, tax: 224, total: 3424, staff: 'วิไลลักษณ์', tech: 'สมชาย', status: 'ปกติ' },
    { id: 'JOB-2023-012', date: '02/11/2023', branch: '001 - สำนักงานใหญ่', cost: 850, tax: 59.5, total: 909.5, staff: 'พงศธร', tech: 'วิชัย', status: 'ยกเลิก' },
];

const DataField = ({ label, value, highlight, badge }: any) => (
    <div className="space-y-1">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
        {badge ? (
            <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                    badge === 'success' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}
            >
                {value || '-'}
            </span>
        ) : (
            <p className={`text-sm md:text-base font-medium ${highlight ? 'text-orangeUKH font-bold' : 'text-gray-700'}`}>
                {value || '-'}
            </p>
        )}
    </div>
);

const DocRow = ({ label, value }: any) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
        <span className="text-gray-500">{label}</span>
        <span className="font-semibold text-gray-800">{value || '-'}</span>
    </div>
);

const ContentTabs = ({ vehicleData, activeTab, setActiveTab }: ContentTabsProps) => {
    const totalCost = mockRepairData.reduce((acc, curr) => acc + (curr.status !== 'ยกเลิก' ? curr.cost : 0), 0);
    const totalTax = mockRepairData.reduce((acc, curr) => acc + (curr.status !== 'ยกเลิก' ? curr.tax : 0), 0);
    const totalAmount = mockRepairData.reduce((acc, curr) => acc + (curr.status !== 'ยกเลิก' ? curr.total : 0), 0);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex border-b border-slate-200 bg-slate-50">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold transition-all ${
                        activeTab === 'details'
                            ? 'bg-white text-orange-600 border-t-2 border-orange-600 shadow-[0_-1px_0_0_rgba(249,115,22,1)]'
                            : 'text-slate-500 hover:bg-slate-100'
                    }`}
                >
                    <FaCar className="w-5 h-5" />
                    รายละเอียดรถ
                </button>
                <button
                    onClick={() => setActiveTab('repair')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold transition-all ${
                        activeTab === 'repair'
                            ? 'bg-white text-orange-600 border-t-2 border-orange-600 shadow-[0_-1px_0_0_rgba(249,115,22,1)]'
                            : 'text-slate-500 hover:bg-slate-100'
                    }`}
                >
                    <FaWrench className="w-5 h-5" />
                    รายการซ่อม
                </button>
            </div>

            <div className="p-6">
                {activeTab === 'repair' ? (
                    /* ========== รายการซ่อม Tab ========== */
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2 text-slate-600">
                                <FaClipboardList className="w-4.5 h-4.5" />
                                <span className="font-semibold">ประวัติการเข้าซ่อมทั้งหมด</span>
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full text-left border-collapse min-w-[1000px]">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-600 uppercase text-xs font-bold border-b border-slate-200">
                                        <th className="px-4 py-3">เลขที่ใบ JOB</th>
                                        <th className="px-4 py-3">วันที่ JOB</th>
                                        <th className="px-4 py-3">รหัสสาขา</th>
                                        <th className="px-4 py-3 text-right">มูลค่าต้นทุน</th>
                                        <th className="px-4 py-3 text-right">ภาษี</th>
                                        <th className="px-4 py-3 text-right">ยอดรวมภาษี</th>
                                        <th className="px-4 py-3 text-center">พนักงาน</th>
                                        <th className="px-4 py-3 text-center">รหัสช่าง</th>
                                        <th className="px-4 py-3 text-center">สถานะ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {mockRepairData.map((row, idx) => (
                                        <tr
                                            key={idx}
                                            className={`hover:bg-orange-50/50 transition-colors ${row.status === 'ยกเลิก' ? 'bg-red-50/30' : ''}`}
                                        >
                                            <td className="px-4 py-4 font-bold text-orange-600">{row.id}</td>
                                            <td className="px-4 py-4 text-slate-600">{row.date}</td>
                                            <td className="px-4 py-4 text-slate-500 text-sm">{row.branch}</td>
                                            <td className="px-4 py-4 text-right font-medium">
                                                {row.cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-4 text-right text-slate-500">
                                                {row.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-4 text-right font-bold text-slate-800">
                                                {row.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-4 text-center text-sm">{row.staff}</td>
                                            <td className="px-4 py-4 text-center text-sm">{row.tech}</td>
                                            <td className="px-4 py-4 text-center">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                                                        row.status === 'ปกติ'
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-red-100 text-red-700'
                                                    }`}
                                                >
                                                    {row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr className="bg-slate-800 text-white font-bold">
                                        <td className="px-4 py-3 text-right uppercase text-xs tracking-wider border-r border-slate-700">
                                            รวมทั้งสิ้น (สุทธิ)
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-4 py-3 text-right text-orange-400 text-lg font-black italic">
                                            {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="bg-slate-700/50"></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                ) : (
                    /* ========== รายละเอียดรถ Tab ========== */
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Main Info Column */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Primary Details Card */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="bg-orange-50 px-6 py-4 border-b border-orange-100 flex items-center gap-2">
                                        <FaCar className="text-orangeUKH w-5 h-5" />
                                        <h2 className="font-bold text-orangeUKH">รายละเอียดตัวรถ</h2>
                                    </div>
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <DataField label="เลขตัวถัง" value={vehicleData.chassis} highlight />
                                        <DataField label="เลขทะเบียน" value={vehicleData.license} highlight />
                                        <DataField label="เลขที่อ้างอิง" value={vehicleData.refNo} />
                                        <DataField label="เลขกุญแจ" value="K-7782" />
                                        <DataField label="รหัสลูกค้า" value="CUST-001" />
                                        <DataField label="ชื่อลูกค้า" value={vehicleData.customer} />
                                        <DataField label="เลขที่สัญญา" value="CON-2023-0012" />
                                        <DataField label="ประเภทการขาย" value="ขายเงินสด" />
                                    </div>
                                </div>

                                {/* Specifications Card */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                                        <FaFilter className="text-gray-600 w-5 h-5" />
                                        <h2 className="font-bold text-gray-800">คุณลักษณะและสถานะ</h2>
                                    </div>
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <DataField label="ยี่ห้อ" value={vehicleData.brand} />
                                        <DataField label="รุ่น" value={vehicleData.model} />
                                        <DataField label="ปีที่ผลิต" value={vehicleData.year} />
                                        <DataField label="สี" value={vehicleData.color} />
                                        <DataField label="ขนาด" value="2.4L" />
                                        <DataField label="แบบ" value="Smart Cab" />
                                        <DataField label="สถานะปัจจุบัน" value={vehicleData.status} badge="success" />
                                        <DataField label="สถานะรถ" value="ปกติ" />
                                        <DataField label="คลังที่เก็บ" value="Main Warehouse" />
                                    </div>
                                </div>

                                {/* Document Info */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                                        <FaFileLines className="text-gray-600 w-5 h-5" />
                                        <h2 className="font-bold text-gray-800">ข้อมูลเอกสาร</h2>
                                    </div>
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                                        <DocRow label="เลขที่ใบกำกับ" value="INV-6600123" />
                                        <DocRow label="วันที่ใบกำกับ" value="12/05/2023" />
                                        <DocRow label="บริษัทเจ้าหนี้" value="บจก. ตัวอย่าง ยานยนต์" />
                                        <DocRow label="เลขเครื่อง" value="2GD-FTV-XXXX" />
                                        <DocRow label="เลขที่ใบส่งของ" value="DEL-99120" />
                                        <DocRow label="วันที่ใบส่งของ" value="15/05/2023" />
                                    </div>
                                </div>
                            </div>

                            {/* Pricing Column */}
                            <div className="space-y-6">
                                <div className="bg-gradient-to-br from-orangeUKH to-red-600 text-white rounded-2xl shadow-xl p-6">
                                    <div className="flex items-center gap-2 mb-6">
                                        <FaDollarSign className="w-6 h-6" />
                                        <h2 className="text-xl font-bold">สรุปยอดเงิน</h2>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-end border-b border-white/20 pb-4">
                                            <span className="text-orange-100 font-medium">มูลค่าตัวรถ</span>
                                            <div className="text-right">
                                                <span className="text-2xl font-bold">
                                                    {Number(vehicleData.price).toLocaleString()}
                                                </span>
                                                <span className="ml-2 text-xs text-orange-100">บาท</span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-end border-b border-white/20 pb-4">
                                            <span className="text-orange-100 font-medium">ภาษี (VAT 7%)</span>
                                            <div className="text-right">
                                                <span className="text-xl font-semibold">
                                                    {Number(vehicleData.tax).toLocaleString()}
                                                </span>
                                                <span className="ml-2 text-xs text-orange-100">บาท</span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-end pt-2">
                                            <span className="text-orange-50 font-bold uppercase tracking-wider text-sm">
                                                รวมราคาต้นทุน
                                            </span>
                                            <div className="text-right">
                                                <span className="text-3xl font-black text-yellow-300">
                                                    {Number(vehicleData.totalCost).toLocaleString()}
                                                </span>
                                                <span className="block text-xs text-orange-100">สุทธิ (รวมภาษี)</span>
                                            </div>
                                        </div>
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

export default ContentTabs;
