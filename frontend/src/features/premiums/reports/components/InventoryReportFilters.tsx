/**
 * คอมโพเนนต์ตัวกรองสำหรับรายงานสินค้าคงเหลือ (Inventory Report Filters)
 * ทำหน้าที่แสดงฟอร์มสำหรับเลือกเงื่อนไขการค้นหา เช่น สาขา, กลุ่มสินค้า, สถานที่เก็บ เป็นต้น
 */
import React from 'react';
import { TbFilter, TbFolder, TbCalendar, TbLock, TbSearch, TbChevronDown } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface InventoryReportFiltersProps {
    filters: any;
    setFilters: (f: any) => void;
    reportOption: string;
    setReportOption: (o: string) => void;
    sortOption: string;
    setSortOption: (o: string) => void;
    flags: any;
    setFlags: (f: any) => void;
}

const InputField = ({ label, value, onChange, placeholder, icon: Icon = TbFolder }: any) => (
    <div className="space-y-1.5 flex-1">
        <label className="text-sm font-medium text-gray-500 ml-1">
            {label}
        </label>
        <div className="relative group">
            <input 
                type="text" 
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full pl-4 pr-10 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-normal text-gray-700 shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-300 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all">
                <Icon size={18} />
            </button>
        </div>
    </div>
);

const InventoryReportFilters: React.FC<InventoryReportFiltersProps> = ({ 
    filters, setFilters, reportOption, setReportOption, sortOption, setSortOption, flags, setFlags 
}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
                <div className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[40px] border border-gray-100 p-4 sm:p-6 lg:p-10 shadow-sm">
                    <div className="flex items-center gap-4 mb-10">
                        <div className="p-2.5 bg-primary-100 text-primary-600 rounded-xl shadow-inner">
                            <TbFilter size={20} />
                        </div>
                        <div>
                            <SectionTitle className="text-xl font-semibold text-gray-800">เงื่อนไขการตรวจสอบข้อมูล</SectionTitle>
                            <BodyText className="text-sm font-medium text-gray-400 mt-0.5">FILTER PARAMETERS</BodyText>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                        <div className="flex gap-4">
                            <InputField 
                                label="สาขา" 
                                value={filters.branch} 
                                onChange={(v: string) => setFilters({...filters, branch: v})} 
                                placeholder="ค้นหาสาขา..."
                            />
                            <InputField 
                                label="กลุ่มสินค้า" 
                                value={filters.productGroup} 
                                onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                                placeholder="เลือกกลุ่ม..."
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-500 ml-1">ข้อมูล ณ เดือน / ปี</label>
                            <div className="flex gap-3">
                                <div className="relative flex-[1.5]">
                                    <input 
                                        type="text" 
                                        value={filters.month}
                                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-[20px] text-base font-normal text-center text-gray-700 outline-none"
                                        readOnly
                                    />
                                    <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                </div>
                                <input
                                    type="number"
                                    value={filters.year}
                                    onChange={(e) => setFilters({...filters, year: e.target.value})}
                                    className="flex-1 px-5 py-3.5 bg-white border border-gray-100 rounded-[20px] text-base font-normal text-center text-gray-700 shadow-sm focus:border-primary-500 outline-none transition-all"
                                />
                                <button className="p-3.5 bg-white text-gray-300 rounded-[20px] hover:text-primary-600 transition-all border border-gray-100 shadow-sm active:scale-95">
                                    <TbLock size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <InputField 
                                label="จากรหัสสินค้า" 
                                value={filters.fromPartNo} 
                                onChange={(v: string) => setFilters({...filters, fromPartNo: v})} 
                                placeholder="เริ่มต้นรหัส..."
                            />
                            <InputField 
                                label="ถึงรหัสสินค้า" 
                                value={filters.toPartNo} 
                                onChange={(v: string) => setFilters({...filters, toPartNo: v})} 
                                placeholder="สิ้นสุดรหัส..."
                            />
                        </div>

                        <div className="flex gap-4">
                            <InputField 
                                label="ยี่ห้อสินค้า" 
                                value={filters.brand} 
                                onChange={(v: string) => setFilters({...filters, brand: v})} 
                                placeholder="ระบุยี่ห้อ..."
                            />
                            <div className="space-y-2 w-1/3">
                                <label className="text-sm font-medium text-gray-500 ml-1">ระดับราคา</label>
                                <div className="relative">
                                    <select 
                                        value={filters.priceLevel}
                                        onChange={(e) => setFilters({...filters, priceLevel: e.target.value})}
                                        className="w-full px-5 py-3.5 bg-white border border-gray-100 rounded-[20px] text-base font-normal text-gray-700 shadow-sm outline-none appearance-none cursor-pointer focus:border-primary-500 transition-all"
                                    >
                                        {[1,2,3,4].map(n => <option key={n} value={n.toString()}>ระดับ {n}</option>)}
                                    </select>
                                    <TbChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={16} />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <InputField
                                label="สถานที่เก็บ"
                                value={filters.location}
                                icon={TbSearch}
                                onChange={(v: string) => setFilters({...filters, location: v})} 
                                placeholder="รหัสคลัง/ที่เก็บ..."
                            />
                            <InputField 
                                label="ผู้จำหน่าย (Vendor)" 
                                value={filters.vendor} 
                                onChange={(v: string) => setFilters({...filters, vendor: v})} 
                                placeholder="รหัส Vendor..."
                            />
                        </div>

                        <InputField 
                            label="รุ่นสินค้า" 
                            value={filters.model} 
                            onChange={(v: string) => setFilters({...filters, model: v})} 
                            placeholder="ระบุรุ่น (Model)..."
                        />
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-2xl sm:rounded-[32px] border border-gray-100 p-4 sm:p-6 lg:p-8 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <TbFilter className="text-primary-500" />
                        <SectionTitle className="text-base font-semibold text-gray-800">ตัวเลือกรายงาน</SectionTitle>
                    </div>

                    <div className="space-y-4">
                        <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-50 space-y-3">
                            <BodyText className="text-sm font-medium text-gray-400">ยอดคงเหลือที่ต้องการดู</BodyText>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { id: 'all', label: 'ทั้งหมด' },
                                    { id: 'stock-gt-0', label: 'Stock > 0' },
                                    { id: 'stock-lt-0', label: 'Stock < 0' },
                                    { id: 'stock-eq-0', label: 'Stock = 0' },
                                ].map((opt) => (
                                    <button
                                        key={opt.id}
                                        onClick={() => setReportOption(opt.id)}
                                        className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all border ${reportOption === opt.id ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200'}`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-50 space-y-3">
                            <BodyText className="text-sm font-medium text-gray-400">เรียงลำดับข้อมูลตาม</BodyText>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { id: 'partno', label: 'รหัสสินค้า' },
                                    { id: 'group', label: 'กลุ่มสินค้า' },
                                    { id: 'locat', label: 'ที่เก็บ' },
                                ].map((opt) => (
                                    <button
                                        key={opt.id}
                                        onClick={() => setSortOption(opt.id)}
                                        className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all border ${sortOption === opt.id ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200'}`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                        {[
                            { id: 'excludeZero', label: 'ไม่รวมรายการที่ Onh=0, Allo=0' },
                            { id: 'noConsumables', label: 'ไม่รวมวัสดุสิ้นเปลือง' },
                        ].map((flag: any) => (
                            <label key={flag.id} className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${flags[flag.id as keyof typeof flags] ? 'bg-primary-500 border-primary-500' : 'border-gray-200 group-hover:border-primary-300'}`}>
                                    <input
                                        type="checkbox"
                                        checked={flags[flag.id as keyof typeof flags]}
                                        onChange={(e) => setFlags({ ...flags, [flag.id]: e.target.checked })}
                                        className="hidden"
                                    />
                                    {flags[flag.id as keyof typeof flags] && <TbChevronDown className="text-white rotate-180" size={16} />}
                                </div>
                                <span className={`text-base font-semibold transition-colors ${flags[flag.id as keyof typeof flags] ? 'text-gray-800' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                    {flag.label}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InventoryReportFilters;
