
//// Floating Action Menu (Speed Dial)
//// ใช้สำหรับแสดงปุ่มเมนูลอยมุมจอ
//// เมื่อกดปุ่มหลัก จะเปิดเมนู action ต่าง ๆ เช่น
//// - สร้างรายการใหม่
//// - นำเข้าข้อมูล
//// - ปุ่ม action แบบ dynamic ตามที่ส่งเข้ามา
//// รองรับ animation, backdrop blur และคลิกนอกเมนูเพื่อปิด

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  TbPlus, 
  TbMenu2,
  TbFileImport
} from 'react-icons/tb';

import { ActionType, DOCUMENT_ACTIONS } from './types';

const ACTION_OPTIONS = DOCUMENT_ACTIONS;

interface ActionSpeedDialProps {
  actions?: ActionType[]; // If empty, show all
  onAction?: (action: ActionType) => void;
  onNew?: (isQuickAction?: boolean) => void;
  onImport?: () => void;
}

const ActionSpeedDial: React.FC<ActionSpeedDialProps> = ({ actions, onAction, onNew, onImport }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const displayedActions = actions 
    ? ACTION_OPTIONS.filter(opt => actions.includes(opt.id))
    : ACTION_OPTIONS;

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (displayedActions.length === 0 || !mounted) return null;


  return createPortal(
    <>
      {/* Backdrop Blur Overlay */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-[6px] z-[9998] transition-all duration-500 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      />

      <div ref={menuRef} className="fixed bottom-8 left-8 z-[9999] flex flex-col-reverse items-start gap-5 pointer-events-none">
        {/* Main Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 rounded-2xl shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group relative overflow-hidden z-20 flex items-center justify-center pointer-events-auto ${
            isOpen ? 'bg-gray-950 text-white rotate-180' : 'bg-orange-500 text-white active:scale-90'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          {isOpen ? (
            <TbPlus className="rotate-45 relative z-10 transition-transform duration-500" size={26} />
          ) : (
            <TbMenu2 className="relative z-10" size={26} />
          )}
        </button>

        {/* Action Menu (Vertical List) */}
        <div className={`flex flex-col-reverse items-start gap-4 transition-all duration-500 ${
          isOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}>
          {onImport && (
            <button
              onClick={() => { onImport(); setIsOpen(false); }}
              className={`group flex items-center gap-4 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isOpen 
                  ? 'opacity-100 translate-y-0 scale-100' 
                  : 'opacity-0 translate-y-10 scale-75'
              } hover:translate-x-2`}
              style={{ 
                transitionDelay: isOpen 
                  ? `${displayedActions.length * 100 + 100}ms` 
                  : '0ms' 
              }}
            >
              <div className="bg-indigo-500 text-white p-3.5 rounded-2xl shadow-xl group-hover:scale-110 active:scale-90 transition-all">
                <TbFileImport size={22} />
              </div>
              <div className="bg-white/95 backdrop-blur-md border border-gray-100 px-5 py-2.5 rounded-2xl shadow-xl">
                <span className="text-sm font-bold text-gray-700 uppercase tracking-widest">นำเข้าข้อมูล</span>
              </div>
            </button>
          )}

          {onNew && (
            <button
              onClick={() => { onNew(); setIsOpen(false); }}
              className={`group flex items-center gap-4 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isOpen 
                  ? 'opacity-100 translate-y-0 scale-100' 
                  : 'opacity-0 translate-y-10 scale-75'
              } hover:translate-x-2`}
              style={{ 
                transitionDelay: isOpen 
                  ? `${displayedActions.length * 100}ms` 
                  : '50ms' 
              }}
            >
              <div className="bg-emerald-500 text-white p-3.5 rounded-2xl shadow-xl group-hover:scale-110 active:scale-90 transition-all">
                <TbPlus size={22} />
              </div>
              <div className="bg-white/95 backdrop-blur-md border border-gray-100 px-5 py-2.5 rounded-2xl shadow-xl">
                <span className="text-sm font-bold text-gray-700 uppercase tracking-widest">สร้างรายการใหม่</span>
              </div>
            </button>
          )}

          {displayedActions.map((action, idx) => (
            <button
              key={action.id}
              onClick={() => {
                onAction?.(action.id);
                setIsOpen(false);
              }}
              className={`group flex items-center gap-4 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isOpen 
                  ? 'opacity-100 translate-y-0 scale-100' 
                  : 'opacity-0 translate-y-10 scale-75'
              } hover:translate-x-2`}
              style={{ 
                transitionDelay: isOpen 
                  ? `${idx * 100}ms` 
                  : `${(displayedActions.length - 1 - idx) * 50 + 100}ms` 
              }}
            >
              <div className={`${action.color} text-white p-3.5 rounded-2xl shadow-xl group-hover:scale-110 active:scale-90 transition-all duration-300 shadow-orange-500/10`}>
                <action.icon size={22} />
              </div>
              
              <div className="bg-white/95 backdrop-blur-md border border-gray-100 px-5 py-2.5 rounded-2xl shadow-xl group-hover:shadow-2xl transition-all duration-300">
                <span className="text-sm font-bold text-gray-700 whitespace-nowrap uppercase tracking-widest">
                  {action.label}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </>,
    document.body
  );
};

export default ActionSpeedDial;
