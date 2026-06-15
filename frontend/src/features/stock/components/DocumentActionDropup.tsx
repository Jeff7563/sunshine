import { useState, useRef, useEffect } from 'react';
import { TbChevronUp, TbDotsVertical } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

export interface DropupAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  colorClass?: string; // e.g., 'text-primary-600 hover:bg-primary-50'
}

interface DocumentActionDropupProps {
  actions: DropupAction[];
  label?: string;
  icon?: React.ReactNode;
  buttonClass?: string;
}

const DocumentActionDropup = ({
  actions,
  label = 'ตัวเลือกเอกสาร',
  icon = <TbDotsVertical size={18} />,
  buttonClass = 'px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-sm',
}: DocumentActionDropupProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!actions || actions.length === 0) return null;

  return (
    <div className="relative inline-block" ref={menuRef}>
      <BodyText
        as="button"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-xl text-sm font-medium transition-all ${buttonClass} ${isOpen ? 'ring-2 ring-gray-200 bg-gray-50' : ''}`}
      >
        {icon}
        {label}
        <TbChevronUp size={16} className={`transition-transform duration-200 opacity-50 ${isOpen ? 'rotate-180' : ''}`} />
      </BodyText>

      {/* Dropup Menu */}
      <div
        className={`absolute bottom-full left-0 mb-2 min-w-[200px] bg-white rounded-2xl shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.15)] border border-gray-100 p-1.5 transition-all origin-bottom-left z-[100] ${
          isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2 pointer-events-none'
        }`}
      >
        {actions.map((action) => (
          <BodyText
            as="button"
            key={action.label}
            type="button"
            onClick={() => {
              action.onClick();
              setIsOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all text-left ${
              action.colorClass || 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            {action.icon}
            {action.label}
          </BodyText>
        ))}
      </div>
    </div>
  );
};

export default DocumentActionDropup;
