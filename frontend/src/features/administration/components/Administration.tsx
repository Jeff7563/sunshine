import { Link } from 'react-router-dom';
import { TbMenu2, TbLock, TbUsers } from 'react-icons/tb';

// การ์ดสำหรับแต่ละเมนู Administration
interface AdminCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  iconBgColor: string;
}

const AdminCard: React.FC<AdminCardProps> = ({ title, description, icon, path, iconBgColor }) => {
  return (
    <Link to={path} className="block bg-white border border-gray-200 hover:border-orange-500 transition-colors">
      <div className="p-6">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={`flex-shrink-0 w-12 h-12 flex items-center justify-center ${iconBgColor}`}>
            {icon}
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
          
          {/* Arrow */}
          <div className="flex-shrink-0 text-gray-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
};

export const Administration = () => {
  const adminMenus: AdminCardProps[] = [
    {
      title: 'Menu Management',
      description: 'จัดการเมนูของระบบ เพิ่ม ลบ แก้ไข และกำหนด icon, path, parent menu',
      icon: <TbMenu2 className="w-6 h-6 text-blue-600" />,
      path: '/menu-management',
      iconBgColor: 'bg-blue-50',
    },
    {
      title: 'Permissions',
      description: 'จัดการสิทธิ์ของผู้ใช้แต่ละคน กำหนดสิทธิ์ view, create, update, delete ของแต่ละเมนู',
      icon: <TbLock className="w-6 h-6 text-orange-500" />,
      path: '/permissions',
      iconBgColor: 'bg-orange-50',
    },
    {
      title: 'User Management',
      description: 'จัดการข้อมูลผู้ใช้ เพิ่ม ลบ แก้ไข และตั้งค่าสถานะผู้ใช้',
      icon: <TbUsers className="w-6 h-6 text-green-600" />,
      path: '/accounts',
      iconBgColor: 'bg-green-50',
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Administration</h1>
        <p className="text-gray-600">จัดการการตั้งค่าและสิทธิ์ของระบบ</p>
      </div>

      {/* Admin Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminMenus.map((menu) => (
          <AdminCard key={menu.path} {...menu} />
        ))}
      </div>
    </div>
  );
};
