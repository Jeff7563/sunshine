/**
 * คอมโพเนนต์ฟอร์มกลุ่มสินค้า (Product Group Form)
 * ทำหน้าที่แสดงแบบฟอร์มจัดการกลุ่มสินค้าและการเชื่อมโยงรหัสบัญชี
 */
import React from 'react';
import { TbLayoutGrid, TbSettings, TbRefresh, TbPercentage, TbSearch } from 'react-icons/tb';
import { ProductGroup } from '../types';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface ProductGroupFormProps {
    form: ProductGroup;
    setForm: (val: ProductGroup) => void;
}

const ProductGroupForm: React.FC<ProductGroupFormProps> = ({
    form,
    setForm
}) => {
    return (
        <div className="max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white border border-slate-200 shadow-2xl shadow-slate-200/50 rounded-[48px] p-16 relative overflow-hidden">
                {/* Watermark */}
                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                    <TbLayoutGrid size={240} />
                </div>

                {/* Top Banner */}
                <div className="bg-blue-500 text-white px-8 py-3 rounded-2xl mb-12 flex items-center justify-between text-xs font-bold shadow-lg shadow-blue-100 relative z-10">
                    <div className="flex items-center gap-4">
                        <span className="opacity-80">วันที่แก้ไขล่าสุด:</span>
                        <span>15 เมษายน 2026, เวลา 03:57 PM</span>
                    </div>
                    <div className="flex items-center gap-4 border-l border-white/20 pl-4">
                        <span className="opacity-80">ผู้แก้ไข:</span>
                        <span>User : BA131</span>
                    </div>
                </div>

                <div className="flex items-start gap-6 mb-12 pb-8 border-b border-slate-50 relative z-10">
                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                        <TbSettings size={32} />
                    </div>
                    <div>
                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">รายละเอียดกลุ่มสินค้า</SectionTitle>
                        <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-widest mt-1 italic">Category Configuration & Policy</BodyText>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 relative z-10">
                    {/* Group ID */}
                    <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium text-slate-600">รหัสกลุ่มสินค้า</label>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={form.id}
                                onChange={(e) => setForm({...form, id: e.target.value.toUpperCase()})}
                                className="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-primary-600 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all uppercase"
                                placeholder="เช่น GP, OL..."
                            />
                            <button className="px-4 py-3.5 bg-slate-100 text-slate-600 rounded-2xl text-xs font-bold hover:bg-slate-200 transition-all">
                                <TbRefresh size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Account ID */}
                    <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium text-slate-600">รหัสบัญชี</label>
                        <input 
                            type="text" 
                            value={form.accountId}
                            onChange={(e) => setForm({...form, accountId: e.target.value})}
                            className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm font-mono"
                            placeholder="ระบุรหัสบัญชี..."
                        />
                    </div>

                    {/* Group Name */}
                    <div className="md:col-span-2 flex flex-col gap-3">
                        <label className="text-sm font-medium text-slate-600">ชื่อกลุ่มสินค้า</label>
                        <input 
                            type="text" 
                            value={form.name}
                            onChange={(e) => setForm({...form, name: e.target.value})}
                            className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm"
                            placeholder="ระบุชื่อกลุ่มสินค้า..."
                        />
                    </div>

                    {/* Discounts Section */}
                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-10 mt-4 p-10 bg-slate-50/50 rounded-[32px] border border-slate-100 shadow-inner">
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-primary-500 shadow-sm border border-slate-100">
                                    <TbPercentage size={16} />
                                </div>
                                <label className="text-sm font-medium text-slate-700 uppercase tracking-tight">Limit ส่วนลดไม่เกิน</label>
                            </div>
                            <div className="relative">
                                <input 
                                    type="number" 
                                    value={form.limitDiscount}
                                    onChange={(e) => setForm({...form, limitDiscount: parseFloat(e.target.value)})}
                                    className="w-full pl-6 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-xl font-normal text-slate-800 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm"
                                />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xl">%</span>
                            </div>
                            <BodyText className="text-[10px] font-medium text-slate-400 pl-2">จำกัดเปอร์เซ็นต์ส่วนลดในการขายหน้าร้าน</BodyText>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-blue-500 shadow-sm border border-slate-100">
                                    <TbSearch size={16} />
                                </div>
                                <label className="text-sm font-medium text-slate-700 uppercase tracking-tight">ส่วนลดในการสั่งซื้อ</label>
                            </div>
                            <div className="relative">
                                <input 
                                    type="number" 
                                    value={form.orderDiscount}
                                    onChange={(e) => setForm({...form, orderDiscount: parseFloat(e.target.value)})}
                                    className="w-full pl-6 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-xl font-normal text-slate-800 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                                />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xl">%</span>
                            </div>
                            <BodyText className="text-[10px] font-medium text-slate-400 pl-2 italic text-blue-600">Link กับระบบการสั่งซื้ออัตโนมัติ</BodyText>
                        </div>
                    </div>
                </div>

                {/* Special Actions */}
                <div className="mt-12 flex justify-end gap-3 relative z-10">
                    <button className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl text-xs font-bold hover:bg-slate-50 transition-all flex items-center gap-2">
                        <TbRefresh size={18} /> เปลี่ยนรหัสกลุ่ม
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductGroupForm;
