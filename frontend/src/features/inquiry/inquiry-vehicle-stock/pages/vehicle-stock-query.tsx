import { useState, useEffect } from 'react';
import { FaMagnifyingGlass, FaCar, FaWrench, FaClipboardList, FaFilter, FaFileLines, FaDollarSign } from 'react-icons/fa6';
import { useInquiry } from '../../inquiry-by-conditions/hooks/useInquiry';
import type { InquiryResultItem } from '../../../inquiry/types';

import LookupModal from '../components/LookupModal';
import type { VehicleStockData, LookupColumn } from '../components/ContentTabs';

const VehicleStockQueryPage = () => {
    const { results, loading, handleSearch, hasSearched } = useInquiry();
    const [searchType, setSearchType] = useState('chassis');
    const [searchValue, setSearchValue] = useState('');
    const [vehicleData, setVehicleData] = useState<VehicleStockData | null>(null);
    const [showLookupModal, setShowLookupModal] = useState(false);
    const [activeTab, setActiveTab] = useState('details');

    const handleSearchClick = async () => {
        if (!searchValue.trim()) return;


        switch (searchType) {
            case 'chassis':
                handleSearch({});
                break;
            case 'license':
                handleSearch({});
                break;
            case 'ref':
                handleSearch({});
                break;
            case 'key':
                handleSearch({});
                break;
            default:
                handleSearch({});
        }
    };

    const handleVehicleSelect = (item: any) => {
        const vehicle = item as unknown as InquiryResultItem;
        setVehicleData({
            chassis: vehicle.chassisNo || '',
            license: 'กข 1234 กทม.',
            refNo: `REF-${vehicle.contractNo || '9901'}`,
            customer: 'สมชาย ใจดี',
            brand: vehicle.brand || '',
            model: vehicle.model || '',
            color: vehicle.color || '',
            year: '2023',
            status: vehicle.status === 'N' ? 'พร้อมขาย' : 'จองแล้ว',
            price: '750000.00',
            tax: '52500.00',
            totalCost: '802500.00',
        });
        setSearchValue(vehicle.chassisNo || '');
        setShowLookupModal(false);
    };


    useEffect(() => {
        if (results.length > 0 && searchValue) {

            const foundVehicle = results[0];

            if (foundVehicle) {
                setVehicleData({
                    chassis: foundVehicle.chassisNo || '',
                    license: 'กข 1234 กทม.',
                    refNo: `REF-${foundVehicle.contractNo || '9901'}`,
                    customer: 'สมชาย ใจดี',
                    brand: foundVehicle.brand || '',
                    model: foundVehicle.model || '',
                    color: foundVehicle.color || '',
                    year: '2023',
                    status: foundVehicle.status === 'N' ? 'พร้อมขาย' : 'จองแล้ว',
                    price: '750000.00',
                    tax: '52500.00',
                    totalCost: '802500.00',
                });
            }
        }
    }, [results, searchValue]);


    useEffect(() => {
        if (showLookupModal) {
            handleSearch({});
        }
    }, [showLookupModal]);

    const searchTypes = [
        { id: 'chassis', label: 'เลขตัวถัง' },
        { id: 'license', label: 'เลขทะเบียน' },
        { id: 'ref', label: 'เลขที่อ้างอิง' },
        { id: 'key', label: 'เลขกุญแจ' },
    ];

    // ข้อมูลจำลองสำหรับตัวอย่างรายการซ่อม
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

    const totalCost = mockRepairData.reduce((acc, curr) => acc + (curr.status !== 'ยกเลิก' ? curr.cost : 0), 0);
    const totalTax = mockRepairData.reduce((acc, curr) => acc + (curr.status !== 'ยกเลิก' ? curr.tax : 0), 0);
    const totalAmount = mockRepairData.reduce((acc, curr) => acc + (curr.status !== 'ยกเลิก' ? curr.total : 0), 0);

    const vehicleLookupColumns: LookupColumn[] = [
        { key: 'chassisNo', label: 'เลขตัวถัง' },
        { key: 'engineNo', label: 'เลขเครื่อง' },
        { key: 'license', label: 'เลขทะเบียน' },
        { key: 'keyNo', label: 'เลขกุญแจ' },
        { key: 'status', label: 'สถานะการขาย' },
        { key: 'reservationNo', label: 'เลขที่จอง' },
        { key: 'contractNo', label: 'เลขที่อ้างอิง' },
        { key: 'brand', label: 'ยี่ห้อ' },
        { key: 'model', label: 'รุ่นรถ' },
        { key: 'style', label: 'แบบ' },
        { key: 'color', label: 'สี' },
        { key: 'cc', label: 'ขนาด' },
        { key: 'countLocation', label: 'สาขา' },
        { key: 'warehouse', label: 'คลังที่เก็บ' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">

                {/* Search Bar */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        {searchTypes.map((type) => (
                            <label
                                key={type.id}
                                className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${searchType === type.id
                                    ? 'border-orangeUKH bg-orange-50 text-orangeUKH'
                                    : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200'
                                    }`}
                            >
                                <input
                                    type="radio"
                                    className="hidden"
                                    name="searchType"
                                    checked={searchType === type.id}
                                    onChange={() => setSearchType(type.id)}
                                />
                                <div
                                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${searchType === type.id ? 'border-orangeUKH' : 'border-gray-300'
                                        }`}
                                >
                                    {searchType === type.id && <div className="w-2 h-2 bg-orangeUKH rounded-full" />}
                                </div>
                                <span className="font-medium text-sm">{type.label}</span>
                            </label>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-grow">
                            <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                                Value
                            </label>
                            <div className="flex w-full group">
                                <input
                                    type="text"
                                    placeholder="ระบุค่าที่ต้องการค้นหา..."
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowLookupModal(true)}
                                    className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
                                >
                                    <FaMagnifyingGlass className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <button
                            onClick={handleSearchClick}
                            disabled={loading}
                            className="px-8 py-3 bg-orangeUKH text-white rounded-xl font-semibold hover:opacity-90 shadow-lg shadow-orangeUKH/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {loading ? 'กำลังค้นหา...' : 'ค้นหาข้อมูล'}
                        </button>
                    </div>
                </div>

                {/* Lookup Modal */}
                <LookupModal
                    open={showLookupModal}
                    title="ค้นหาข้อมูลรถ"
                    columns={vehicleLookupColumns}
                    data={results}
                    onSelect={handleVehicleSelect}
                    onClose={() => setShowLookupModal(false)}
                />

                {/* No Results State */}
                {!loading && hasSearched && !vehicleData && results.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="flex flex-col items-center justify-center space-y-4">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                                <FaMagnifyingGlass className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-700">ไม่พบข้อมูลที่ค้นหา</h3>
                            <p className="text-sm text-gray-500">ลองเปลี่ยนเงื่อนไขการค้นหาแล้วลองใหม่อีกครั้ง</p>
                        </div>
                    </div>
                )}

                {/* Data Display Content */}
                {vehicleData && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Content Tabs - Full Width */}
                        <div className="lg:col-span-3">
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="flex border-b border-slate-200 bg-slate-50">
                                    <button
                                        onClick={() => setActiveTab('details')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold transition-all ${activeTab === 'details'
                                                ? 'bg-white text-orange-600 border-t-2 border-orange-600 shadow-[0_-1px_0_0_rgba(249,115,22,1)]'
                                                : 'text-slate-500 hover:bg-slate-100'
                                            }`}
                                    >
                                        <FaCar className="w-5 h-5" />
                                        รายละเอียดรถ
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('repair')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold transition-all ${activeTab === 'repair'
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
                                                            <tr key={idx} className={`hover:bg-orange-50/50 transition-colors ${row.status === 'ยกเลิก' ? 'bg-red-50/30' : ''}`}>
                                                                <td className="px-4 py-4 font-bold text-orange-600">{row.id}</td>
                                                                <td className="px-4 py-4 text-slate-600">{row.date}</td>
                                                                <td className="px-4 py-4 text-slate-500 text-sm">{row.branch}</td>
                                                                <td className="px-4 py-4 text-right font-medium">{row.cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                                <td className="px-4 py-4 text-right text-slate-500">{row.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                                <td className="px-4 py-4 text-right font-bold text-slate-800">{row.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                                <td className="px-4 py-4 text-center text-sm">{row.staff}</td>
                                                                <td className="px-4 py-4 text-center text-sm">{row.tech}</td>
                                                                <td className="px-4 py-4 text-center">
                                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${row.status === 'ปกติ' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                                        }`}>
                                                                        {row.status}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                    
                                                </table>
                                                <div>
                                                        <tr className="bg-slate-800 text-white font-bold flex items-center">
                                                            <td  className="px-4 py-3 text-right uppercase text-xs tracking-wider border-r border-slate-700">รวมทั้งสิ้น (สุทธิ)</td>
                                                            <td className="px-4 py-3 text-right">{totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                            <td className="px-4 py-3 text-right">{totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                            <td className="px-4 py-3 text-right text-orange-400 text-lg font-black italic">{totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                            <td  className="bg-slate-700/50"></td>
                                                        </tr>
                                                    </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            {/* Vehicle Details Content */}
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
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// UI Components
const DataField = ({ label, value, highlight, badge }: any) => (
    <div className="space-y-1">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
        {badge ? (
            <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${badge === 'success' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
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

export default VehicleStockQueryPage;
