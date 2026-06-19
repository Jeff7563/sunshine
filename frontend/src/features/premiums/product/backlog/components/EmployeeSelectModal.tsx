import React from 'react';
import { TbUser, TbSearch, TbCheck } from 'react-icons/tb';

import { BodyText, ModalFrame, SectionTitle } from '@/features/premiums/components';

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
        <ModalFrame
            isOpen={true}
            onClose={onClose}
            title="เลือกพนักงาน"
            subtitle="Authorized Personnel Selection"
            icon={TbUser}
            maxWidth="max-w-lg"
        >
            <div className="space-y-6">
                <div className="relative group">
                    <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                    <input className="w-full pl-13 pr-6 py-4 bg-slate-50 border border-gray-100 rounded-[2rem] text-sm font-normal outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-inner" placeholder="ค้นหาชื่อหรือรหัสพนักงาน..." />
                </div>
                <div className="space-y-3 max-h-[450px] overflow-y-auto pr-3 custom-scrollbar">
                    {employees.map((emp) => {
                        const empLabel = `${emp.code} - ${emp.name}`;
                        return (
                            <button 
                                key={emp.code}
                                onClick={() => { setSelectedEmployee(empLabel); onClose(); }}
                                className={`w-full p-6 text-left rounded-[2rem] border transition-all flex items-center gap-5 group relative overflow-hidden ${selectedEmployee === empLabel ? 'bg-primary-600 border-primary-600 text-white shadow-xl shadow-primary-100' : 'bg-white border-gray-100 text-gray-600 hover:bg-primary-50 hover:border-primary-200'}`}
                            >
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${selectedEmployee === empLabel ? 'bg-white/20 text-white' : 'bg-gray-50 text-gray-400 group-hover:text-primary-500'}`}>
                                    <TbUser size={22} />
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <span className="text-sm font-bold">{empLabel}</span>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${selectedEmployee === empLabel ? 'text-white/60' : 'text-gray-300 group-hover:text-primary-300'}`}>Sales Personnel</span>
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
        </ModalFrame>
    );
};
