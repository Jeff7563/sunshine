import { SectionTitle } from '@/components';
import React from 'react';
import { FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

interface StatusCardProps {
  name: string;
  status: 'online' | 'offline' | 'degraded';
  message: string;
  latency?: number;
  details?: {
    label: string;
    value: string;
  }[];
  onClick?: () => void;
}

const StatusCard: React.FC<StatusCardProps> = ({ 
  name, 
  status, 
  message, 
  latency, 
  details, 
  onClick 
}) => {
  return (
    <div 
      className={`p-5 rounded-3xl border transition-all ${
        status === 'online' ? 'bg-green-50/30 border-green-100 hover:bg-green-50' : 
        status === 'degraded' ? 'bg-primary-50/30 border-primary-100 hover:bg-primary-50' : 
        'bg-red-50/30 border-red-100 hover:bg-red-50'
      } ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <SectionTitle as="h3" className="text-base font-semibold text-gray-800 leading-tight">{name}</SectionTitle>
          <div className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-semibold ${
            status === 'online' ? 'bg-green-100 text-green-700' : 
            status === 'degraded' ? 'bg-primary-100 text-primary-700' : 
            'bg-red-100 text-red-700'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${
              status === 'online' ? 'bg-green-500 animate-pulse' : 
              status === 'degraded' ? 'bg-primary-500' : 
              'bg-red-500'
            }`}></span>
            {status === 'online' ? 'ปกติ' : status === 'degraded' ? 'พบความล่าช้า' : 'พบข้อผิดพลาด'}
          </div>
        </div>
        {status === 'online' ? (
          <FaCheckCircle className="text-green-500 text-lg" />
        ) : (
          <FaExclamationCircle className="text-red-500 text-lg" />
        )}
      </div>
      
      <p className="text-sm font-semibold text-gray-600 mb-4 line-clamp-1">{message}</p>
      
      {/* Technical Details Section */}
      {details && details.length > 0 && (
        <div className="pt-3 border-t border-gray-100/50 grid grid-cols-1 gap-2 mb-4">
          {details.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center text-sm font-semibold">
              <span className="text-gray-400">{item.label}</span>
              <span className="text-gray-700 bg-white/50 px-1.5 py-0.5 rounded border border-gray-100">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between items-center text-sm font-semibold text-gray-400">
        <span>ตอบสนอง: {latency ? `${latency}ms` : 'N/A'}</span>
      </div>
    </div>
  );
};

export default StatusCard;
