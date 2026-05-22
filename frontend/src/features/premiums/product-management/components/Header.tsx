import React from 'react';
import { TbArrowLeft, TbPackage, TbUserCheck } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface HeaderProps {
    role: 'Admin' | 'Staff';
    setRole: (role: 'Admin' | 'Staff') => void;
    onBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({ role, setRole, onBack }) => {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm gap-4">
            <div className="flex items-center gap-4">
                {onBack && (
                    <button onClick={onBack} className="p-3 hover:bg-gray-50 rounded-2xl text-gray-400 hover:text-orange-600 transition-all">
                        <TbArrowLeft size={24} />
                    </button>
                )}
                <div>
                    <SectionTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <TbPackage className="text-orange-600" /> จัดการข้อมูลสินค้า
                    </SectionTitle>
                    <BodyText className="text-sm font-semibold text-gray-400">Product & Promotion Management Suite</BodyText>
                </div>
            </div>

            <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-2xl border border-gray-100 shadow-inner">
                <button 
                    onClick={() => setRole('Admin')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${role === 'Admin' ? 'bg-orange-600 text-white shadow-md' : 'text-gray-500 hover:bg-white'}`}
                >
                    <TbUserCheck size={18} /> Admin Mode
                </button>
                <button 
                    onClick={() => setRole('Staff')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${role === 'Staff' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-white'}`}
                >
                    <TbUserCheck size={18} /> Staff Mode
                </button>
            </div>
        </div>
    );
};

export default Header;
