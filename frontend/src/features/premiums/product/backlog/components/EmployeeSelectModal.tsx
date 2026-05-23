/**
 * หน้าต่างเลือกพนักงาน (Employee Selection Modal)
 */
import React from 'react';
import { TbUser, TbX, TbSearch, TbCheck } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface EmployeeSelectModalProps {
    onClose: () => void;
    selectedEmployee: string;
    setSelectedEmployee: (val: string) => void;
    employees: any[];
}

export const EmployeeSelectModal: React.FC<EmployeeSelectModalProps> = ({
    onClose,
    selectedEmployee,
    setSelectedEmployee,
    employees
}) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-[#0f172a]/60 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-lg bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
                <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-orange-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-orange-100">
                            <TbUser size={28} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-gray-800 tracking-tight">เลือกพนักงาน</h3>
                            <BodyText className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mt-1 italic">Authorized Personnel Selection</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 bg-white text-gray-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-gray-100 active:scale-95">
                        <TbX size={24} />
                    </button>
                </div>
                <div className="p-10 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                        <input className="w-full pl-13 pr-6 py-4 bg-slate-50 border border-gray-100 rounded-[2rem] text-sm font-bold outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหาชื่อหรือรหัสพนักงาน..." />
                    </div>
                    <div className="space-y-3 max-h-[450px] overflow-y-auto pr-3 custom-scrollbar">
                        {employees.map((emp) => {
                            const empLabel = `${emp.code} - ${emp.name}`;
                            return (
                                <button 
                                    key={emp.code}
                                    onClick={() => { setSelectedEmployee(empLabel); onClose(); }}
                                    className={`w-full p-6 text-left rounded-[2rem] border transition-all flex items-center gap-5 group relative overflow-hidden ${selectedEmployee === empLabel ? 'bg-orange-600 border-orange-600 text-white shadow-xl shadow-orange-100' : 'bg-white border-gray-100 text-gray-600 hover:bg-orange-50 hover:border-orange-200'}`}
                                >
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${selectedEmployee === empLabel ? 'bg-white/20 text-white' : 'bg-gray-50 text-gray-400 group-hover:text-orange-500'}`}>
                                        <TbUser size={22} />
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-sm font-bold">{empLabel}</span>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider ${selectedEmployee === empLabel ? 'text-white/60' : 'text-gray-300 group-hover:text-orange-300'}`}>Sales Personnel</span>
                                    </div>
                                    {selectedEmployee === empLabel && (
                                        <div className="ml-auto w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                                            <TbCheck className="text-white" size={18} />
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};
