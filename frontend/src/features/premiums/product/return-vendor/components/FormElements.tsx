/**
 * คอมโพเนนต์ฟอร์มย่อย (Form Elements) สำหรับหน้าส่งของคืนผู้จำหน่าย
 * ประกอบด้วย FormRow (แถวป้ายกำกับ) และ InputNew (ช่องกรอกข้อมูลพร้อมไอคอน)
 */
import React from 'react';
import { TbFolder } from 'react-icons/tb';

export const FormRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div className="flex flex-col gap-2">
        <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">{label}</label>
        {children}
    </div>
);

export const InputNew: React.FC<any> = ({ actionIcon: _Icon, onAction, ...props }) => (
    onAction ? (
        /* ช่องกรอกข้อมูลแบบมีปุ่มโฟลเดอร์สีส้มรวมอยู่ท้าย (Unified Style) */
        <div className="flex border border-slate-100 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-primary-500/10 focus-within:border-primary-500 transition-all bg-slate-50/50 shadow-sm group">
            <input
                {...props}
                className="flex-1 h-14 pl-6 pr-4 text-sm font-normal border-none outline-none bg-transparent text-slate-700 placeholder:text-slate-300 cursor-pointer"
            />
            <button
                type="button"
                onClick={onAction}
                className="w-14 flex items-center justify-center bg-primary-500 text-white hover:bg-primary-600 transition-all active:scale-95 shrink-0 shadow-sm"
            >
                <TbFolder size={22} />
            </button>
        </div>
    ) : (
        /* ช่องกรอกข้อมูลธรรมดา ไม่มีปุ่ม */
        <div className="relative group">
            <input
                {...props}
                className={`w-full h-14 pl-6 pr-6 bg-slate-50/50 border border-slate-100 rounded-2xl text-sm font-normal text-slate-700 placeholder:text-slate-300 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all shadow-sm ${props.readOnly ? 'cursor-default' : 'cursor-text'}`}
            />
        </div>
    )
);
