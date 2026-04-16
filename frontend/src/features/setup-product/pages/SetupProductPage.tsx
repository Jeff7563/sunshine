import { useLocation } from 'react-router-dom';
import { FaBox, FaCopyright, FaTag, FaLayerGroup, FaPalette, FaRulerCombined, FaDollarSign } from 'react-icons/fa6';
import ProductSetup from './ProductSetup';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const parameterMenuItems: MenuItem[] = [
  { id: 'product-type', label: 'ประเภทสินค้า', icon: FaBox },
  { id: 'brand', label: 'ยี่ห้อสินค้า', icon: FaCopyright },
  { id: 'model', label: 'รุ่นสินค้า', icon: FaTag },
  { id: 'style', label: 'แบบสินค้า', icon: FaLayerGroup },
  { id: 'color', label: 'สี', icon: FaPalette },
  { id: 'size', label: 'ขนาด', icon: FaRulerCombined },
  { id: 'price', label: 'ราคามาตรฐาน', icon: FaDollarSign },
];

const SetupProductPage = () => {
  const location = useLocation();
  // Get the last part of the URL path (e.g., 'product-type', 'brand', etc.)
  const pathSegments = location.pathname.split('/');
  const parameterType = pathSegments[pathSegments.length - 1];

  // Map the parameter type to the menu item ID
  const activeItem = parameterMenuItems.find((item) => item.id === parameterType) || parameterMenuItems[0];

  const IconComponent = activeItem?.icon || FaBox;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <IconComponent className="w-6 h-6 text-accent-500" />
        <h2 className="text-xl font-bold text-gray-800">{activeItem?.label || 'ตั้งค่าพารามิเตอร์'}</h2>
      </div>

      {/* Content */}
      <ProductSetup categoryLabel={activeItem?.label || 'ตั้งค่าพารามิเตอร์'} />
    </div>
  );
};

export default SetupProductPage;
