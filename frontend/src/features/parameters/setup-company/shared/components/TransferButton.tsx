import React from 'react';
import { TbTransfer } from "react-icons/tb";

interface TransferButtonProps {
  onClick?: () => void;
  text?: string;
  className?: string;
  disabled?: boolean;
}

const TransferButton: React.FC<TransferButtonProps> = ({
  onClick,
  text = 'โอนข้อมูลไปแฟ้มเจ้าหนี้',
  className = '',
  disabled = false,
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
        ${disabled
          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
          : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-gray-400 active:scale-95'
        } ${className}`}
    >
      <TbTransfer className="w-4 h-4" />
      <span>{text}</span>
    </button>
  );
};

export default TransferButton;