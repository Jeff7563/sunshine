import { FaBox, FaCopyright, FaTag, FaLayerGroup, FaPalette, FaRulerCombined, FaDollarSign } from 'react-icons/fa6';

export interface TabConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const tabConfigs: TabConfig[] = [
  { id: 'product-type', label: 'ประเภทสินค้า', icon: FaBox },
  { id: 'brand', label: 'ยี่ห้อสินค้า', icon: FaCopyright },
  { id: 'model', label: 'รุ่นสินค้า', icon: FaTag },
  { id: 'style', label: 'แบบสินค้า', icon: FaLayerGroup },
  { id: 'color', label: 'สี', icon: FaPalette },
  { id: 'size', label: 'ขนาด', icon: FaRulerCombined },
  { id: 'price', label: 'ราคามาตรฐาน', icon: FaDollarSign },
];

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const TabNavigation = ({ activeTab, onTabChange }: TabNavigationProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex overflow-x-auto">
        {tabConfigs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 whitespace-nowrap transition-all duration-200 border-b-2 flex-shrink-0
                ${isActive
                  ? 'border-accent-500 text-accent-600 bg-accent-50/30 font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
            >
              <IconComponent className={`w-5 h-5 ${isActive ? 'text-accent-500' : 'text-gray-400'}`} />
              <span className="text-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TabNavigation;
