/**
 * คอมโพเนนต์ฟอร์มยี่ห้อสินค้า (Brand Form)
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับสร้างหรือแก้ไขข้อมูลยี่ห้อสินค้า
 */
import React from 'react';
import { TbBookmark, TbEdit, TbRefresh } from 'react-icons/tb';
import { Brand } from '../types';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface BrandFormProps {
    form: Brand;
    setForm: (val: Brand) => void;
}

const BrandForm: React.FC<BrandFormProps> = ({
    form,
    setForm
}) => {
    return (
        <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white border border-slate-200 shadow-2xl shadow-slate-200/50 rounded-[48px] p-16 relative overflow-hidden">
                {/* Watermark */}
                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                    <TbBookmark size={200} />
                </div>

                {/* Top Banner */}
                <div className="bg-rose-400 text-white px-8 py-3 rounded-2xl mb-12 flex items-center justify-between text-xs font-bold shadow-lg shadow-rose-100 relative z-10">
                    <div className="flex items-center gap-4">
                        <span className="opacity-80">วันที่แก้ไขล่าสุด:</span>
                        <span>15 เมษายน 2026, เวลา 03:09 PM</span>
                    </div>
                    <div className="flex items-center gap-4 border-l border-white/20 pl-4">
                        <span className="opacity-80">ผู้แก้ไข:</span>
                        <span>User : BA131</span>
                    </div>
                </div>

                <div className="flex items-start gap-6 mb-12 pb-8 border-b border-slate-50 relative z-10">
                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                        <TbEdit size={32} />
                    </div>
                    <div>
                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ระบุข้อมูลยี่ห้อสินค้า</SectionTitle>
                        <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-widest mt-1 italic">Brand Identification & Properties</BodyText>
                    </div>
                </div>

                <div className="space-y-10 relative z-10">
                    {/* Brand Code Row */}
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <label className="text-sm font-medium text-slate-600 md:w-48 shrink-0">รหัสยี่ห้อ</label>
                        <div className="flex-1 flex gap-3">
                            <input 
                                type="text" 
                                value={form.id}
                                onChange={(e) => setForm({...form, id: e.target.value.toUpperCase()})}
                                className="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-primary-600 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all uppercase"
                                placeholder="ระบุรหัสยี่ห้อ (เช่น H, Y, S)..."
                            />
                            <button className="px-6 py-3.5 bg-slate-900 text-white rounded-2xl text-xs font-bold hover:bg-slate-700 transition-all shadow-lg active:scale-95 flex items-center gap-2 whitespace-nowrap">
                                <TbRefresh size={16} /> เปลี่ยนรหัสยี่ห้อ
                            </button>
                        </div>
                    </div>

                    {/* Brand Name Row */}
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <label className="text-sm font-medium text-slate-600 md:w-48 shrink-0">ชื่อยี่ห้อสินค้า</label>
                        <div className="flex-1">
                            <input 
                                type="text" 
                                value={form.name}
                                onChange={(e) => setForm({...form, name: e.target.value})}
                                className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm"
                                placeholder="ระบุชื่อยี่ห้อสินค้า..."
                            />
                        </div>
                    </div>
                </div>

                {/* Bottom Actions Helper */}
                <div className="mt-20 pt-8 border-t border-slate-50 text-center">
                    <BodyText className="text-[10px] font-medium text-slate-300 uppercase tracking-[0.2em] italic flex items-center justify-center gap-3">
                        <span className="w-8 h-[1px] bg-slate-100" />
                        Please press "Save" to apply changes
                        <span className="w-8 h-[1px] bg-slate-100" />
                    </BodyText>
                </div>
            </div>
        </div>
    );
};

export default BrandForm;
