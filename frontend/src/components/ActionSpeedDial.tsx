import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  TbPlus, 
  TbPrinter, 
  TbFileExport, 
  TbFileInvoice, 
  TbArrowsLeftRight,
  TbMenu2
} from 'react-icons/tb';

export type ActionType = 'print_form' | 'receipt' | 'export_excel' | 'transfer_form';

interface ActionOption {
  id: ActionType;
  label: string;
  icon: React.ElementType;
  color: string;
}

const ACTION_OPTIONS: ActionOption[] = [
  { id: 'print_form', label: 'พิมพ์ Form', icon: TbPrinter, color: 'bg-blue-500' },
  { id: 'receipt', label: 'ใบรับสินค้า', icon: TbFileInvoice, color: 'bg-emerald-500' },
  { id: 'export_excel', label: 'Export to Excel', icon: TbFileExport, color: 'bg-orange-500' },
  { id: 'transfer_form', label: 'ใบโอนย้าย', icon: TbArrowsLeftRight, color: 'bg-indigo-500' },
];

interface ActionSpeedDialProps {
  actions?: ActionType[]; // If empty, show all
  onAction?: (action: ActionType) => void;
}

const ActionSpeedDial: React.FC<ActionSpeedDialProps> = ({ actions, onAction }) => {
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

  const radius = 100; // Distance from main button

  return createPortal(
    <>
      {/* Backdrop Blur Overlay */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-[6px] z-[9998] transition-all duration-500 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      />

      <div ref={menuRef} className="fixed bottom-8 left-8 z-[9999] w-14 h-14">
        {/* Action Menu (Radial Arc) */}
        {displayedActions.map((action, idx) => {
          // Calculate angle for each button in a 90-degree arc
          // If 1 button: 90 deg
          // If 2 buttons: 90, 0 deg
          // If 3 buttons: 90, 45, 0 deg
          // If 4 buttons: 90, 60, 30, 0 deg
          const total = displayedActions.length;
          const angle = total === 1 ? 90 : 90 - (idx * (90 / (total - 1)));
          const radian = (angle * Math.PI) / 180;
          
          const x = isOpen ? Math.cos(radian) * radius : 0;
          const y = isOpen ? Math.sin(radian) * radius : 0;

          return (
            <button
              key={action.id}
              onClick={() => {
                onAction?.(action.id);
                setIsOpen(false);
              }}
              className={`absolute group flex items-center justify-center transition-all duration-500 ease-out-back ${
                isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-0 pointer-events-none'
              }`}
              style={{ 
                transform: `translate(${x}px, ${-y}px)`,
                transitionDelay: isOpen ? `${idx * 50}ms` : '0ms'
              }}
            >
              <div className={`${action.color} text-white p-3.5 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all relative`}>
                <action.icon size={22} />
                
                {/* Tooltip Label */}
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-gray-950/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-lg border border-white/10 whitespace-nowrap pointer-events-none uppercase tracking-widest">
                  {action.label}
                </span>
              </div>
            </button>
          );
        })}

        {/* Main Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`absolute inset-0 p-4 rounded-[1.5rem] shadow-2xl transition-all duration-500 group relative overflow-hidden z-20 ${
            isOpen ? 'bg-gray-950 text-white rotate-180' : 'bg-orange-500 text-white'
          }`}
        >
          {/* Glow effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          {isOpen ? (
            <TbPlus className="rotate-45 relative z-10" size={28} />
          ) : (
            <div className="relative z-10 flex items-center justify-center">
               <TbMenu2 size={28} />
            </div>
          )}
        </button>
      </div>
    </>,
    document.body
  );
};

export default ActionSpeedDial;
