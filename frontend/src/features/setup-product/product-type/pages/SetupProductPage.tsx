import { useState } from 'react';
import { FaBox, FaCopyright, FaTag, FaLayerGroup, FaPalette, FaRulerCombined, FaDollarSign } from 'react-icons/fa6';
import ProductSetup from './ProductSetup';
import  BrandSetup  from '../../product-brand/pages/BrandSetup';
import  ModelSetup  from '../../product-model/pages/ModelSetup';
import  StyleSetup  from '../../product-style/pages/StyleSetup';
import ColorSetup from '../../product-color/pages/ColorSetup';
import SizeSetup from '../../product-size/pages/SizeSetup';
import PriceSetup from '../../product-price/pages/PriceSetup';
import TabNavigation from '../../shared/components/TabNavigation';

interface TabConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SetupProductPage = () => {
  const [activeTab, setActiveTab] = useState('product-type');

  const tabConfigs: TabConfig[] = [
    { id: 'product-type', label: 'ประเภทสินค้า', icon: FaBox },
    { id: 'brand', label: 'ยี่ห้อสินค้า', icon: FaCopyright },
    { id: 'model', label: 'รุ่นสินค้า', icon: FaTag },
    { id: 'style', label: 'แบบสินค้า', icon: FaLayerGroup },
    { id: 'color', label: 'สี', icon: FaPalette },
    { id: 'size', label: 'ขนาด', icon: FaRulerCombined },
    { id: 'price', label: 'ราคามาตรฐาน', icon: FaDollarSign },
  ];

  const activeItem = tabConfigs.find((item) => item.id === activeTab) || tabConfigs[0];
  const IconComponent = activeItem?.icon || FaBox;

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'product-type':
        return <ProductSetup categoryLabel={activeItem?.label || 'ประเภทสินค้า'} />;
      case 'brand':
        return <BrandSetup />;
      case 'model':
        return <ModelSetup />;
      case 'style':
        return <StyleSetup />;
      case 'color':
        return <ColorSetup />;
      case 'size':
        return <SizeSetup />;
      case 'price':
        return <PriceSetup />;
      default:
        return <ProductSetup categoryLabel={activeItem?.label || 'ประเภทสินค้า'} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <IconComponent className="w-6 h-6 text-accent-500" />
        <h2 className="text-xl font-bold text-gray-800">{activeItem?.label || 'ตั้งค่าพารามิเตอร์'}</h2>
      </div>

      {/* Tab Navigation */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Content */}
      <div className="transition-all duration-300">
        {renderActiveComponent()}
      </div>
    </div>
  );
};

export default SetupProductPage;
