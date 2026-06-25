import { SectionTitle } from '@/components';
import React from 'react';
import { TbBuildingStore, TbUsers, TbX } from 'react-icons/tb';
// Mock data removed - use API instead

const MOCK_BRANCHES: any[] = [];
const MOCK_EMPLOYEES: any[] = [];

export const BranchLookupModal: React.FC<{ 
    onClose: () => void; 
    onSelect: (val: string) => void 
}> = ({ onClose, onSelect }) => (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 animate-in fade-in duration-200">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden">
            <div className="px-10 py-8 bg-slate-900 text-white flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <TbBuildingStore size={28} className="text-primary-500" />
                    <SectionTitle as="h3" className="text-xl font-bold tracking-tight">เลือกสาขา (Branch)</SectionTitle>
                </div>
                <button onClick={onClose}><TbX size={24} /></button>
            </div>
            <div className="p-10 space-y-4 max-h-[60vh] overflow-y-auto">
                {MOCK_BRANCHES.map(branch => (
                    <button 
                        key={branch.code}
                        onClick={() => onSelect(`${branch.code} (${branch.name})`)}
                        className="w-full p-6 text-left bg-slate-50 hover:bg-primary-50 hover:text-primary-600 rounded-2xl text-base font-bold transition-all border border-slate-100 flex items-center justify-between group"
                    >
                        <span>{branch.name}</span>
                        <span className="text-sm text-slate-400 group-hover:text-primary-400 font-medium">รหัส: {branch.code}</span>
                    </button>
                ))}
            </div>
        </div>
    </div>
);

export const EmployeeLookupModal: React.FC<{ 
    onClose: () => void; 
    onSelect: (val: string) => void 
}> = ({ onClose, onSelect }) => (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 animate-in fade-in duration-200">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden">
            <div className="px-10 py-8 bg-slate-900 text-white flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <TbUsers size={28} className="text-primary-500" />
                    <SectionTitle as="h3" className="text-xl font-bold tracking-tight">เลือกพนักงาน (Employee)</SectionTitle>
                </div>
                <button onClick={onClose}><TbX size={24} /></button>
            </div>
            <div className="p-10 space-y-4 max-h-[60vh] overflow-y-auto">
                {MOCK_EMPLOYEES.map(emp => (
                    <button 
                        key={emp.code}
                        onClick={() => onSelect(`${emp.code} (${emp.name})`)}
                        className="w-full p-6 text-left bg-slate-50 hover:bg-primary-50 hover:text-primary-600 rounded-2xl text-base font-bold transition-all border border-slate-100 flex items-center justify-between group"
                    >
                        <span>{emp.name}</span>
                        <span className="text-sm text-slate-400 group-hover:text-primary-400 font-medium">รหัส: {emp.code}</span>
                    </button>
                ))}
            </div>
        </div>
    </div>
);
