import { SectionTitle, BodyText } from '@/components';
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
    <div className="p-3 bg-primary-600/10 rounded-xl text-primary-600 border border-primary-600/20 shadow-sm">
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <SectionTitle className="text-gray-900 tracking-tight">{title}</SectionTitle>
      {subtitle && <BodyText as="p" className="text-sm text-gray-400 mt-0.5">{subtitle}</BodyText>}
    </div>
  </div>
);

export default SetupPageHeader;
