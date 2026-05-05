import React from 'react';
import { FaPencil } from 'react-icons/fa6';

interface SetupPageHeaderProps {
  title: string;
  subtitle?: string;
  /** Defaults to FaPencil when omitted */
  icon?: React.ComponentType<{ className?: string; size?: number }>;
}

const SetupPageHeader = ({
  title,
  subtitle,
  icon: Icon = FaPencil,
}: SetupPageHeaderProps) => (
  <div className="flex items-center gap-3">
    <div className="p-3 bg-orange-50 rounded-xl text-orange-500 border border-orange-100">
      <Icon className="w-5 h-5" size={20} />
    </div>
    <div>
      <h2 className="text-xl font-semibold text-gray-900 tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
    </div>
  </div>
);

export default SetupPageHeader;
