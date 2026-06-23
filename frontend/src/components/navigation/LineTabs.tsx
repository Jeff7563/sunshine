import React from 'react';
import { IconType } from 'react-icons';
import { BodyText } from '../data-display/Typography';

export interface TabItem {
  id: string;
  label: string;
  icon?: IconType;
  badge?: string | number;
}

export interface LineTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  rightContent?: React.ReactNode;
  className?: string;
}

export const LineTabs: React.FC<LineTabsProps> = ({ tabs, activeTab, onChange, rightContent, className = '' }) => {
  return (
    <div className={`sticky top-[64px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[2px] ${
              isActive 
                ? 'text-primary-600 border-primary-500 font-semibold' 
                : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'
            }`}
          >
            <div className="flex items-center gap-2">
              {Icon && <Icon size={18} />}
              <BodyText as="span" className={isActive ? 'font-semibold text-primary-600' : 'text-gray-400 font-semibold hover:text-gray-600'}>{tab.label}</BodyText>
              {tab.badge !== undefined && tab.badge !== 0 && (
                <span className="bg-gray-100 text-gray-500 rounded text-sm font-semibold px-1.5 py-0.5 ml-1">
                  {tab.badge}
                </span>
              )}
            </div>
          </button>
        );
      })}
      
      <div className="flex-1" />
      
      {rightContent && (
        <div className="flex items-center pr-10">
          {rightContent}
        </div>
      )}
    </div>
  );
};
