/**
 * คอมโพเนนต์ตัวกรองสำหรับรายงานความเคลื่อนไหวสินค้า (Movement Report Filters)
 * ทำหน้าที่แสดงฟอร์มรับเงื่อนไขการค้นหาช่วงเวลาการเคลื่อนไหว และตัวเลือกรูปแบบการแสดงผล
 */
import React from 'react';
import { TbFilter, TbFolder, TbCalendar, TbSettings, TbArrowRight, TbChevronDown, TbInfoCircle } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface MovementReportFiltersProps {
    filters: any;
    setFilters: (f: any) => void;
    option: string;
    setOption: (o: string) => void;
    onlyMovement: boolean;
    setOnlyMovement: (v: boolean) => void;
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

const MovementReportFilters: React.FC<MovementReportFiltersProps> = ({ 
    filters, setFilters, option, setOption, onlyMovement, setOnlyMovement 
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
                            <SectionTitle className="text-xl font-semibold text-gray-800">เงื่อนไขการค้นหาข้อมูล</SectionTitle>
                            <BodyText className="text-sm font-medium text-gray-400 mt-0.5">SEARCH PARAMETERS</BodyText>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[32px] bg-gray-50/50 border border-gray-100">
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-500 ml-1">ตั้งแต่วันที่</label>
                            <div className="relative group">
                                <input 
                                    type="date" 
                                    value={filters.fromDate}
                                    onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
                                    className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 shadow-sm focus:border-primary-500 outline-none transition-all"
                                />
                                <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none group-hover:text-primary-500 transition-colors" size={20} />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-500 ml-1">ถึงวันที่</label>
                            <div className="relative group">
                                <input 
                                    type="date" 
                                    value={filters.toDate}
                                    onChange={(e) => setFilters({...filters, toDate: e.target.value})}
                                    className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 shadow-sm focus:border-primary-500 outline-none transition-all"
                                />
                                <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none group-hover:text-primary-500 transition-colors" size={20} />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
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
                        <InputField 
                            label="กลุ่มสินค้า" 
                            value={filters.productGroup} 
                            onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                            placeholder="เลือกกลุ่ม..."
                        />
                        <InputField 
                            label="คลัง/สาขา" 
                            value={filters.branch} 
                            onChange={(v: string) => setFilters({...filters, branch: v})} 
                            placeholder="รหัสคลัง/สาขา..."
                        />
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-2xl sm:rounded-[32px] border border-gray-100 p-4 sm:p-6 lg:p-8 shadow-sm h-full">
                    <div className="flex items-center gap-3 mb-6">
                        <TbSettings className="text-primary-500" />
                        <SectionTitle className="text-base font-semibold text-gray-800">รูปแบบการแสดงผล</SectionTitle>
                    </div>
                    
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <BodyText className="text-sm font-medium text-gray-400">ประเภทรายงาน (Price Type)</BodyText>
                            <div className="grid grid-cols-1 gap-2">
                                {[
                                    { id: 'payable', label: 'แสดงราคาที่ซื้อ (Purchase Price)' },
                                    { id: 'receivable', label: 'แสดงราคาทุน (Cost Price)' },
                                ].map((opt) => (
                                    <button 
                                        key={opt.id}
                                        onClick={() => setOption(opt.id)}
                                        className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all border ${option === opt.id ? 'bg-primary-600 text-white border-primary-600 shadow-md' : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200'}`}
                                    >
                                        {opt.label}
                                        {option === opt.id && <TbArrowRight size={18} />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-6 border-t border-gray-50">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${onlyMovement ? 'bg-primary-500 border-primary-500' : 'border-gray-200 group-hover:border-primary-300'}`}>
                                    <input 
                                        type="checkbox" 
                                        checked={onlyMovement}
                                        onChange={(e) => setOnlyMovement(e.target.checked)}
                                        className="hidden"
                                    />
                                    {onlyMovement && <TbChevronDown className="text-white" size={16} />}
                                </div>
                                <span className={`text-base font-semibold transition-colors ${onlyMovement ? 'text-gray-800' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                    รายงานเฉพาะที่มีการเคลื่อนไหว
                                </span>
                            </label>
                        </div>
                    </div>

                    <div className="mt-12 p-5 rounded-2xl bg-blue-50/50 border border-blue-100 flex gap-4">
                        <TbInfoCircle className="text-blue-500 shrink-0" size={24} />
                        <BodyText className="text-sm font-medium text-blue-700 leading-relaxed">
                            รายงานนี้จะแสดงประวัติการรับเข้าและจ่ายออกของสินค้าแต่ละรายการ (Stock Card) พร้อมคำนวณยอดคงเหลือสะสมตามลำดับเวลา
                        </BodyText>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovementReportFilters;
