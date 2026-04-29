import React from 'react';

interface NewButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export const NewButton: React.FC<NewButtonProps> = ({ 
  onClick, 
  label = "เริ่มรายการใหม่",
  className = "" 
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95 ${className}`}
    >
      <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div> 
      {label}
    </button>
  );
};

export default NewButton;
