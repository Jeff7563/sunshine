import React from 'react';
import { TbBuildingStore, TbSearch, TbX } from 'react-icons/tb';

export const SimpleLookupModal: React.FC<{ 
    title: string; 
    onClose: () => void; 
    onSelect: (val: string) => void 
}> = ({ title, onClose, onSelect }) => (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 animate-in fade-in duration-200">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden">
            <div className="px-10 py-8 bg-slate-900 text-white flex justify-between items-center">
                <h3 className="text-xl font-bold tracking-tight">{title}</h3>
                <button onClick={onClose}><TbX size={24} /></button>
            </div>
            <div className="p-10 space-y-4">
                {['01 - สำนักงานใหญ่', '02 - สาขาบางแค', '03 - สาขารังสิต', 'SP137 - สมพร ใจดี', 'SP138 - สมชาย รักดี'].map(item => (
                    <button 
                        key={item}
                        onClick={() => onSelect(item)}
                        className="w-full p-6 text-left bg-slate-50 hover:bg-orange-50 hover:text-orange-600 rounded-2xl text-base font-bold transition-all border border-slate-100"
                    >
                        {item}
                    </button>
                ))}
            </div>
        </div>
    </div>
);

export const SupplierLookupModal: React.FC<{ 
    onClose: () => void; 
    onSelect: (val: string) => void 
}> = ({ onClose, onSelect }) => (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 animate-in fade-in duration-200">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative w-full max-w-4xl bg-white rounded-[40px] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-10 py-8 bg-slate-900 text-white">
                <div className="flex items-center gap-4">
                    <TbBuildingStore size={28} className="text-orange-500" />
                    <h3 className="text-xl font-bold tracking-tight">เลือกผู้จำหน่าย / คู่ค้า</h3>
                </div>
                <button onClick={onClose}><TbX size={24} /></button>
            </div>
            <div className="p-10 space-y-8">
                <div className="flex gap-4">
                    <div className="flex-1 relative">
                        <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                        <input className="w-full h-14 pl-14 pr-6 bg-slate-50 border border-slate-100 rounded-2xl text-base font-bold outline-none focus:bg-white focus:border-orange-500 transition-all" placeholder="พิมพ์ชื่อผู้จำหน่าย หรือรหัสเจ้าหนี้..." />
                    </div>
                    <button className="px-8 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all">ค้นหา</button>
                </div>
                <div className="border border-slate-100 rounded-[32px] overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">รหัสเจ้าหนี้</th>
                                <th className="px-6 py-4">ชื่อบริษัท / ผู้จำหน่าย</th>
                                <th className="px-6 py-4">เบอร์โทรศัพท์</th>
                                <th className="px-6 py-4 text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm font-bold text-slate-700">
                            {[
                                { id: 'V001', name: 'บริษัท ไทยฮอนด้า จำกัด', tel: '02-123-4567' },
                                { id: 'V002', name: 'หจก. เอส.พี. อะไหล่ยนต์', tel: '02-987-6543' },
                                { id: 'V003', name: 'บริษัท อะไหล่ดีดี จำกัด', tel: '081-111-2222' }
                            ].map(vendor => (
                                <tr key={vendor.id} className="border-t border-slate-50 hover:bg-orange-50/50 transition-colors group">
                                    <td className="px-6 py-5 text-orange-600">{vendor.id}</td>
                                    <td className="px-6 py-5">{vendor.name}</td>
                                    <td className="px-6 py-5 text-slate-400 font-medium">{vendor.tel}</td>
                                    <td className="px-6 py-5 text-center">
                                        <button 
                                            onClick={() => onSelect(`${vendor.id} - ${vendor.name}`)}
                                            className="px-4 py-2 bg-orange-500 text-white rounded-xl text-xs hover:bg-orange-600 transition-all active:scale-95 shadow-sm"
                                        >
                                            เลือก
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
);
