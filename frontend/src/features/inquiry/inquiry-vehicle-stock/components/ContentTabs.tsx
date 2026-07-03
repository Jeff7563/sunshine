import { FaCar, FaFileLines, FaDollarSign, FaFilter, FaWrench, FaClipboardList } from 'react-icons/fa6';
import type { VehicleStockData } from '@/regionAPI/st/st_inquiry_vehicle_stock/types';

interface RepairRecord {
  id: string;
  date: string;
  branch: string;
  cost: number;
  tax: number;
  total: number;
  staff: string;
  tech: string;
  status: 'ปกติ' | 'ยกเลิก';
}

interface ContentTabsProps {
    vehicleData: VehicleStockData;
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

interface DataFieldProps {
    label: string;
    value: string | number;
    highlight?: boolean;
    badge?: 'success' | 'info' | 'warning' | 'error' | 'default';
}

interface DocRowProps {
    label: string;
    value: string | number;
}

const CANCELLED_STATUS = 'ยกเลิก';

const DataField = ({ label, value, highlight, badge }: DataFieldProps) => {
    const getBadgeColor = (badgeType: DataFieldProps['badge']) => {
        switch (badgeType) {
            case 'success':
                return 'bg-green-100 text-green-700';
            case 'info':
                return 'bg-blue-100 text-blue-700';
            case 'warning':
                return 'bg-yellow-100 text-yellow-700';
            case 'error':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
            {badge ? (
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getBadgeColor(badge)}`}>
                    {value || '-'}
                </span>
            ) : (
                <p className={`text-sm md:text-base font-medium ${highlight ? 'text-primary-500 font-bold' : 'text-gray-700'}`}>
                    {value || '-'}
                </p>
            )}
        </div>
    );
};

const DocRow = ({ label, value }: DocRowProps) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
        <span className="text-gray-500">{label}</span>
        <span className="font-semibold text-gray-800">{value || '-'}</span>
    </div>
);

const ContentTabs = ({ vehicleData, activeTab, setActiveTab }: ContentTabsProps) => {
    const repairRecords: RepairRecord[] = [];
    const activeRepairs = repairRecords.filter(r => r.status !== CANCELLED_STATUS);
    const totalCost = activeRepairs.reduce((acc, curr) => acc + curr.cost, 0);
    const totalTax = activeRepairs.reduce((acc, curr) => acc + curr.tax, 0);
    const totalAmount = activeRepairs.reduce((acc, curr) => acc + curr.total, 0);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex border-b border-slate-200 bg-slate-50">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold transition-all ${
                        activeTab === 'details'
                            ? 'bg-white text-primary-600 border-t-2 border-primary-600 shadow-[0_-1px_0_0_rgba(249,115,22,1)]'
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
                            ? 'bg-white text-primary-600 border-t-2 border-primary-600 shadow-[0_-1px_0_0_rgba(249,115,22,1)]'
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
                                    {repairRecords.map((row, idx) => (
                                        <tr
                                            key={idx}
                                            className={`hover:bg-primary-50/50 transition-colors ${row.status === 'ยกเลิก' ? 'bg-red-50/30' : ''}`}
                                        >
                                            <td className="px-4 py-4 font-bold text-primary-600">{row.id}</td>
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
                                    <tr className="border-t-2 border-slate-900 bg-slate-900 text-white">
                                        <td colSpan={3} className="px-4 py-4 align-middle">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
                                                    สรุปรายการซ่อม
                                                </span>
                                                <span className="mt-1 text-sm font-bold text-slate-100">
                                                    รวมทั้งสิ้น (สุทธิ) {activeRepairs.length.toLocaleString()} รายการ
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-right align-middle">
                                            <span className="block text-[11px] uppercase tracking-[0.2em] text-slate-400">
                                                มูลค่าต้นทุน
                                            </span>
                                            <span className="mt-1 block text-base font-bold text-slate-50">
                                                {totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-right align-middle">
                                            <span className="block text-[11px] uppercase tracking-[0.2em] text-slate-400">
                                                ภาษี
                                            </span>
                                            <span className="mt-1 block text-base font-bold text-slate-50">
                                                {totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-right align-middle">
                                            <span className="block text-[11px] uppercase tracking-[0.2em] text-primary-300">
                                                ยอดรวมภาษี
                                            </span>
                                            <span className="mt-1 block text-xl font-black text-primary-400">
                                                {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </td>
                                        <td colSpan={3} className="px-4 py-4 align-middle">
                                            <div className="flex justify-end">
                                                <span className="inline-flex items-center rounded-full border border-primary-400/30 bg-primary-500/10 px-3 py-1 text-xs font-bold text-primary-200">
                                                    ไม่รวมรายการยกเลิก
                                                </span>
                                            </div>
                                        </td>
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
                                    <div className="bg-primary-50 px-6 py-4 border-b border-primary-100 flex items-center gap-2">
                                        <FaCar className="text-primary-500 w-5 h-5" />
                                        <h2 className="font-bold text-primary-500">รายละเอียดตัวรถ</h2>
                                    </div>
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <DataField label="เลขตัวถัง" value={vehicleData.chassis} highlight />
                                        <DataField label="เลขทะเบียน" value={vehicleData.license} highlight />
                                        <DataField label="เลขที่อ้างอิง" value={vehicleData.refNo} />
                                        <DataField label="เลขกุญแจ" value={vehicleData.keyNo ?? ''} />
                                        <DataField label="รหัสลูกค้า" value={vehicleData.customerCode ?? ''} />
                                        <DataField label="ชื่อลูกค้า" value={vehicleData.customer} />
                                        <DataField label="เลขที่สัญญา" value={vehicleData.contractNo ?? ''} />
                                        <DataField label="ประเภทการขาย" value={vehicleData.saleType ?? ''} />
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
                                        <DataField label="ขนาด" value="" />
                                        <DataField label="แบบ" value="" />
                                        <DataField label="สถานะปัจจุบัน" value={vehicleData.status} badge="success" />
                                        <DataField label="สถานะรถ" value="" />
                                        <DataField label="คลังที่เก็บ" value={vehicleData.warehouse ?? ''} />
                                    </div>
                                </div>

                                {/* Document Info */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                                        <FaFileLines className="text-gray-600 w-5 h-5" />
                                        <h2 className="font-bold text-gray-800">ข้อมูลเอกสาร</h2>
                                    </div>
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                                        <DocRow label="เลขที่ใบกำกับ" value={vehicleData.invoiceNo ?? ''} />
                                        <DocRow label="วันที่ใบกำกับ" value="" />
                                        <DocRow label="บริษัทเจ้าหนี้" value={vehicleData.supplierName ?? ''} />
                                        <DocRow label="เลขเครื่อง" value={vehicleData.engineNo ?? ''} />
                                        <DocRow label="เลขที่ใบส่งของ" value={vehicleData.deliveryNo ?? ''} />
                                        <DocRow label="วันที่ใบส่งของ" value="" />
                                    </div>
                                </div>
                            </div>

                            {/* Pricing Column */}
                            <div className="space-y-6">
                                <div className="bg-gradient-to-br from-primary-500 to-red-600 text-white rounded-2xl shadow-xl p-6">
                                    <div className="flex items-center gap-2 mb-6">
                                        <FaDollarSign className="w-6 h-6" />
                                        <h2 className="text-xl font-bold">สรุปยอดเงิน</h2>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-end border-b border-white/20 pb-4">
                                            <span className="text-primary-100 font-medium">มูลค่าตัวรถ</span>
                                            <div className="text-right">
                                                <span className="text-2xl font-bold">
                                                    {Number(vehicleData.price).toLocaleString()}
                                                </span>
                                                <span className="ml-2 text-xs text-primary-100">บาท</span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-end border-b border-white/20 pb-4">
                                            <span className="text-primary-100 font-medium">ภาษี (VAT 7%)</span>
                                            <div className="text-right">
                                                <span className="text-xl font-semibold">
                                                    {Number(vehicleData.tax).toLocaleString()}
                                                </span>
                                                <span className="ml-2 text-xs text-primary-100">บาท</span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-end pt-2">
                                            <span className="text-primary-50 font-bold uppercase tracking-wider text-sm">
                                                รวมราคาต้นทุน
                                            </span>
                                            <div className="text-right">
                                                <span className="text-3xl font-black text-yellow-300">
                                                    {Number(vehicleData.totalCost).toLocaleString()}
                                                </span>
                                                <span className="block text-xs text-primary-100">สุทธิ (รวมภาษี)</span>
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
