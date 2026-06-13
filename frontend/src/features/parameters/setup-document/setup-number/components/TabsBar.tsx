import React from 'react';
import type { TabId, TabItem } from '../types';

interface TabsBarProps {
  tabs: TabItem[];
  activeTab: TabId;
  onTabChange: (tabId: TabId) => void;
}

const TabsBar: React.FC<TabsBarProps> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div className="flex flex-wrap border-b border-gray-200 bg-gray-50">
      {tabs.map((tab) => {
        const TabIcon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'border-primary-500 bg-white text-primary-500'
                : 'border-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-700'
            }`}
          >
            <TabIcon size={16} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default TabsBar;
