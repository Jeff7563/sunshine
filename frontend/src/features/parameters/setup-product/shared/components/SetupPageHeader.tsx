import React from 'react';
import { FaPencil } from 'react-icons/fa6';

interface SetupPageHeaderProps {
  title: string;
  subtitle?: string;
  /** Defaults to FaPencil when omitted */
  icon?: React.ComponentType<{ className?: string }>;
}

const SetupPageHeader = ({
  title,
  subtitle,
  icon: Icon = FaPencil,
}: SetupPageHeaderProps) => (
  <div>
    <h2 className="text-2xl font-bold text-gray-700 flex items-center gap-2">
      <Icon className="text-orangeUKH w-5 h-5" />
      {title}
    </h2>
    {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
  </div>
);

export default SetupPageHeader;
