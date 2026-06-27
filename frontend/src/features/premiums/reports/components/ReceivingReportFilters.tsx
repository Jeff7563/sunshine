/**
 * คอมโพเนนต์ตัวกรองสำหรับรายงานการรับสินค้า (Receiving Report Filters)
 * ทำหน้าที่แสดงฟอร์มระบุเงื่อนไขการค้นหารายการรับเข้า เช่น ผู้จำหน่าย เลขที่เอกสาร เป็นต้น
 */
import React from 'react';
import { TbFilter, TbFolder, TbCalendar, TbTruck, TbSearch, TbBuilding, TbUser } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface ReceivingReportFiltersProps {
    filters: any;
    setFilters: (f: any) => void;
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

const ReceivingReportFilters: React.FC<ReceivingReportFiltersProps> = ({ 
    filters, setFilters 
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
                            <BodyText className="text-sm font-medium text-gray-400 mt-0.5">RECEIVING PARAMETERS</BodyText>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[32px] bg-gray-50/50 border border-gray-100">
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-500 ml-1">ตั้งแต่วันที่รับ</label>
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
                            <label className="text-sm font-medium text-gray-500 ml-1">ถึงวันที่รับ</label>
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
                            label="ผู้จำหน่าย (Vendor)" 
                            value={filters.vendor} 
                            icon={TbTruck}
                            onChange={(v: string) => setFilters({...filters, vendor: v})} 
                            placeholder="รหัสผู้จำหน่าย..."
                        />
                        <InputField 
                            label="เลขที่ใบส่งของ" 
                            value={filters.invoiceNo} 
                            icon={TbSearch}
                            onChange={(v: string) => setFilters({...filters, invoiceNo: v})} 
                            placeholder="ค้นหาเลขที่ใบส่งของ..."
                        />
                        <InputField 
                            label="กลุ่มสินค้า" 
                            value={filters.productGroup}    
                            onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                            placeholder="เลือกกลุ่ม..."
                        />
                        <InputField 
                            label="สาขา/คลัง" 
                            value={filters.branch} 
                            icon={TbBuilding}
                            onChange={(v: string) => setFilters({...filters, branch: v})} 
                            placeholder="รหัสคลังรับสินค้า..."
                        />
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-2xl sm:rounded-[32px] border border-gray-100 p-4 sm:p-6 lg:p-8 shadow-sm h-full">
                    <div className="flex items-center gap-3 mb-6">
                        <TbFilter className="text-blue-500" />
                        <SectionTitle className="text-base font-semibold text-gray-800">ตัวกรองเพิ่มเติม</SectionTitle>
                    </div>
                    
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <BodyText className="text-sm font-medium text-gray-400 ml-1">ประเภทการรับเข้า (Type)</BodyText>
                            <div className="flex flex-col gap-2">
                                {[
                                    { id: 'all', label: 'ทั้งหมด' },
                                    { id: 'purchase', label: 'รับจากการซื้อ' },
                                    { id: 'transfer', label: 'รับจากการโอน' },
                                    { id: 'other', label: 'รับอื่นๆ' },
                                ].map((opt) => (
                                    <button 
                                        key={opt.id}
                                        onClick={() => setFilters({...filters, receiveType: opt.id})}
                                        className={`px-4 py-3 rounded-2xl text-sm font-semibold transition-all border text-left ${filters.receiveType === opt.id ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white text-gray-500 border-gray-100 hover:border-blue-200'}`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 p-6 rounded-3xl bg-primary-50/50 border border-primary-100">
                        <div className="flex items-center gap-3 mb-3">
                            <TbUser className="text-primary-500" />
                            <span className="text-sm font-semibold text-primary-700">เจ้าหน้าที่ผู้เรียกรายงาน</span>
                        </div>
                        <BodyText className="text-base font-medium text-primary-800">
                            แอดมินระบบ (Administrator)
                        </BodyText>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReceivingReportFilters;
