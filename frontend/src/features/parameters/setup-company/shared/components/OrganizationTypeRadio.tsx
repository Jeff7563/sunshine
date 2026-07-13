import React from 'react';

interface OrganizationTypeRadioProps {
  value: string;
  onChange: (value: string) => void;
  branchValue?: string;
  onBranchChange?: (value: string) => void;
  label?: string;
  className?: string;
}

const OrganizationTypeRadio: React.FC<OrganizationTypeRadioProps> = ({
  value,
  onChange,
  branchValue,
  onBranchChange,
  label = 'ประเภทองค์กร',
  className = '',
}) => {
  const isBranchSelected = value?.toLowerCase() === 'branch' || value?.includes('สาขา');
  const isHeadOfficeSelected = value === 'head-office' || value === 'HQ' || (!isBranchSelected && value !== '');

  return (
    <div className={`space-y-3 ${className}`}>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="flex items-center gap-6">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="radio"
            name="organizationType"
            value="head-office"
            checked={isHeadOfficeSelected}
            onChange={(e) => onChange(e.target.value)}
            className="w-4 h-4 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">สำนักงานใหญ่</span>
        </label>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="radio"
            name="organizationType"
            value="branch"
            checked={isBranchSelected}
            onChange={(e) => onChange(e.target.value)}
            className="w-4 h-4 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">สาขาที่</span>
        </label>
      </div>
      {isBranchSelected && onBranchChange && (
        <div className="mt-2">
          <input
            type="text"
            value={branchValue || ''}
            onChange={(e) => onBranchChange(e.target.value)}
            placeholder="ระบุสาขา"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
          />
        </div>
      )}
    </div>
  );
};

export default OrganizationTypeRadio;