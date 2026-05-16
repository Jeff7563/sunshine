import { useLocation } from 'react-router-dom';
import { FaBox, FaCopyright, FaTag, FaLayerGroup, FaPalette, FaRulerCombined, FaDollarSign } from 'react-icons/fa6';
import { TbBuildingFactory2, TbMapPin, TbBuildingWarehouse } from 'react-icons/tb';
import TabNavigation from '../../../layout/TabNavigation';

interface TabConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const allTabConfigs: TabConfig[] = [
  { id: 'product-type', label: 'ประเภทสินค้า', icon: FaBox },
  { id: 'brand', label: 'ยี่ห้อสินค้า', icon: FaCopyright },
  { id: 'model', label: 'รุ่นสินค้า', icon: FaTag },
  { id: 'style', label: 'แบบสินค้า', icon: FaLayerGroup },
  { id: 'color', label: 'สี', icon: FaPalette },
  { id: 'size', label: 'ขนาด', icon: FaRulerCombined },
  { id: 'price', label: 'ราคามาตรฐาน', icon: FaDollarSign },
  { id: 'insurance-companies', label: 'บริษัทประกันภัย', icon: TbBuildingFactory2 },
  { id: 'finance-companies', label: 'บริษัทไฟแนนซ์', icon: TbBuildingFactory2 },
  { id: 'creditor-profiles', label: 'ประวัติเจ้าหนี้', icon: TbBuildingFactory2 },
  { id: 'name-prefixes', label: 'คำนำหน้าชื่อ', icon: TbBuildingFactory2 },
  { id: 'customer-groups', label: 'กลุ่มลูกค้า', icon: TbBuildingFactory2 },
  { id: 'customer-grades', label: 'เกรดลูกค้า', icon: TbBuildingFactory2 },
  { id: 'branch', label: 'สาขา', icon: TbMapPin },
  { id: 'warehouse', label: 'คลังสินค้า', icon: TbBuildingWarehouse },
  { id: 'departments', label: 'แผนก', icon: TbBuildingFactory2 },
  { id: 'employees', label: 'พนักงาน', icon: TbBuildingFactory2 },
];

const SetupProductPage = () => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/');
  const lastSegment = pathSegments[pathSegments.length - 1];

  const activeItem = allTabConfigs.find((item) => item.id === lastSegment) || allTabConfigs[0];
  const IconComponent = activeItem?.icon || FaBox;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3 pb-1 border-b border-gray-100">
        <div className="p-2 bg-orange-50 rounded-xl">
          <IconComponent className="w-5 h-5 text-orangeUKH" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">{activeItem?.label || 'ตั้งค่าพารามิเตอร์'}</h2>
          <p className="text-xs text-gray-400">จัดการข้อมูล{activeItem?.label || 'พารามิเตอร์'}</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <TabNavigation />
    </div>
  );
};

export default SetupProductPage;
