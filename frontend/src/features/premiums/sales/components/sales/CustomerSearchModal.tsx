import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์หน้าต่างค้นหาลูกค้า (Customer Search Modal)
 * ทำหน้าที่แสดงหน้าต่างสำหรับค้นหาและเลือกข้อมูลลูกค้าที่มีในระบบ
 */
import React from 'react';
import { TbX, TbSearch, TbUser } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { Customer } from '@/regionAPI/pr/pageHooks/sales/types';
import { BodyText } from '@/features/premiums/components';


interface CustomerSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    customers: Customer[];
    onSelect: (customer: Customer) => void;
}

const CustomerSearchModal: React.FC<CustomerSearchModalProps> = ({
    isOpen,
    onClose,
    searchQuery,
    setSearchQuery,
    customers,
    onSelect
}) => {
    if (!isOpen) return null;

    const handleSelectCustomer = (customer: Customer) => {
        onSelect(customer);
        onClose();
        void Swal.fire({
            title: `<span className="text-xl font-bold">ดึงข้อมูลสำเร็จ</span>`,
            html: `
                <div className="flex flex-col gap-4 mt-4 text-left p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center font-bold">
                            <TbUser size={20} />
                        </div>
                        <div>
                            <BodyText className="text-[10px] font-medium text-slate-300 uppercase tracking-widest">ลูกค้า</BodyText>
                            <BodyText className="text-sm font-medium text-slate-700">${customer.name}</BodyText>
                        </div>
                    </div>
                    <div className="pl-[52px]">
                        <BodyText className="text-[10px] font-medium text-slate-300 uppercase tracking-widest">รุ่นรถมอเตอร์ไซค์</BodyText>
                        <BodyText className="text-sm font-medium text-primary-600">${customer.bikeModel}</BodyText>
                    </div>
                    <div className="pl-[52px]">
                        <BodyText className="text-[10px] font-medium text-slate-300 uppercase tracking-widest">ของแถมที่เคยได้</BodyText>
                        <BodyText className="text-xs font-medium text-slate-500">${customer.premiums?.join(', ') ?? '-'}</BodyText>
                    </div>
                </div>
                <BodyText className="mt-6 text-xs font-medium text-slate-400 text-center italic underline decoration-slate-200">ตรวจสอบข้อมูลและเลือกของแถมเพิ่มเติมได้ที่ช่อง "รหัสสินค้า"</BodyText>
            `,
            icon: 'success',
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'รับทราบและทำรายการต่อ'
        });
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
                <div className="p-10 bg-[#1a1a1a] flex justify-between items-center text-white">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-[#2a2a2a] rounded-2xl flex items-center justify-center text-primary-500 border border-primary-500/20">
                            <TbUser size={32} />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-2xl font-bold tracking-tight text-white">ค้นหาและประวัติลูกค้า</SectionTitle>
                            <BodyText className="text-[11px] font-medium text-slate-400 uppercase tracking-widest mt-1 italic">Customer Profile & Purchase History</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={28} />
                    </button>
                </div>

                <div className="p-10 bg-white space-y-8">
                    <div className="relative">
                        <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
                        <input 
                            type="text"
                            placeholder="ค้นหาชื่อลูกค้า, เบอร์โทรศัพท์ หรือรหัส..."
                            className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl text-lg font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-inner"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {customers.filter(c => c.name.includes(searchQuery) || c.id.includes(searchQuery)).map(customer => (
                            <div 
                                key={customer.id} 
                                className="group bg-white border border-slate-100 p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[32px] hover:border-primary-200 hover:shadow-xl hover:shadow-primary-100/30 transition-all cursor-pointer relative overflow-hidden active:scale-95"
                                onClick={() => handleSelectCustomer(customer)}
                            >
                                <div className="flex flex-col gap-5">
                                    <div className="flex items-center justify-between">
                                        <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-500 transition-colors shadow-sm">
                                            <TbUser size={24} />
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-primary-300 uppercase tracking-widest">{customer.id}</span>
                                    </div>
                                    <div>
                                        <SectionTitle as="h4" className="text-xl font-bold text-slate-800 group-hover:text-primary-600 transition-colors mb-1">{customer.name}</SectionTitle>
                                        <BodyText className="text-xs font-medium text-slate-400 mb-3">{customer.tel}</BodyText>
                                        
                                        <div className="bg-slate-50 rounded-2xl p-4 space-y-3 border border-slate-100 group-hover:bg-white group-hover:border-primary-100 transition-all">
                                            <div>
                                                <BodyText className="text-[10px] font-medium text-slate-300 uppercase tracking-tighter">รุ่นรถที่ครอบครอง</BodyText>
                                                <BodyText className="text-xs font-medium text-slate-700">{customer.bikeModel}</BodyText>
                                            </div>
                                            <div>
                                                <BodyText className="text-[10px] font-medium text-slate-300 uppercase tracking-tighter">ของแถมที่เคยได้รับ</BodyText>
                                                <div className="flex flex-wrap gap-1.5 mt-1">
                                                    {(customer.premiums ?? []).map((p, i) => (
                                                        <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[9px] font-bold text-slate-500">{p}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-slate-50 flex justify-between items-end">
                                        <div>
                                            <BodyText className="text-[10px] font-medium text-slate-300 uppercase tracking-tighter">ซื้อล่าสุด</BodyText>
                                            <BodyText className="text-xs font-medium text-slate-600">{customer.lastPurchase}</BodyText>
                                        </div>
                                        <button type="button" className="bg-primary-600 text-primary-text px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-primary-100 opacity-0 group-hover:opacity-100 transition-all">เลือกข้อมูล</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerSearchModal;
