// Dashboard Component
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';
import { motorcyclesAPI } from '../../motorcycles/services/motorcyclesApi';
import { useState, useEffect } from 'react';
import { formatNumber } from '../../../utils';
import { FaMotorcycle, FaReceipt, FaBox, FaClock, FaCircleCheck, FaUser, FaChartBar, FaGift } from 'react-icons/fa6';

interface DashboardStats {
  totalMotorcycles: number;
  totalSales: number;
  totalStock: number;
  totalPremiums: number;
  pendingOrders: number;
}

const isProductsApiEnabled = (): boolean => {
  return String((import.meta as any).env.VITE_ENABLE_PRODUCTS_API || '').toLowerCase() === 'true';
};

const Dashboard = () => {
  const { account } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalMotorcycles: 0,
    totalSales: 0,
    totalStock: 0,
    totalPremiums: 0,
    pendingOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      if (!isProductsApiEnabled()) {
        setStats({
          totalMotorcycles: 0,
          totalSales: 0,
          totalStock: 0,
          totalPremiums: 52,
          pendingOrders: 0,
        });
        return;
      }

      const motorcycles = await motorcyclesAPI.getAll();
      setStats({
        totalMotorcycles: motorcycles.length,
        totalSales: 0, 
        totalStock: motorcycles.filter(m => m.cc > 100).length, 
        totalPremiums: 52, // Mock value for now
        pendingOrders: 0, 
      });
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : '';
      if (message.includes('forbidden')) {
        setStats({
          totalMotorcycles: 0,
          totalSales: 0,
          totalStock: 0,
          totalPremiums: 52,
          pendingOrders: 0,
        });
        return;
      }
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, onClick }: { title: string; value: number; icon: any; color: string; onClick?: () => void }) => (
    <div 
      className={`bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{formatNumber(value)}</p>
        </div>
        <div className={`text-4xl p-3 rounded-full ${color} flex items-center justify-center`}><Icon /></div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome back, {account?.acc_fname}! 
        </h1>
        <p className="text-gray-500 mt-2">
          Here's what's happening with your motorcycle business today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <StatCard
          title="Total Motorcycles"
          value={stats.totalMotorcycles}
          icon={FaMotorcycle}
          color="bg-purple-100"
        />
        <StatCard
          title="Total Sales"
          value={stats.totalSales}
          icon={FaReceipt}
          color="bg-green-100"
        />
        <StatCard
          title="Total Stock"
          value={stats.totalStock}
          icon={FaBox}
          color="bg-blue-100"
        />
        <StatCard
          title="ของแถมคงเหลือ"
          value={stats.totalPremiums}
          icon={FaGift}
          color="bg-primary-100"
          onClick={() => navigate('/premiums')}
        />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon={FaClock}
          color="bg-orange-100"
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {[
            { action: 'New motorcycle added', time: '2 hours ago', icon: FaMotorcycle },
            { action: 'Order #1234 completed', time: '3 hours ago', icon: FaCircleCheck },
            { action: 'Stock updated for Wave 125i', time: '5 hours ago', icon: FaBox },
            { action: 'New customer registered', time: '1 day ago', icon: FaUser },
          ].map((activity, index) => {
            const ActivityIcon = activity.icon;
            return (
              <div key={index} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg">
                <div className="text-2xl text-gray-600"><ActivityIcon /></div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{activity.action}</p>
                  <p className="text-sm text-gray-500">{activity.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <button 
            onClick={() => navigate('/motorcycles')}
            className="flex items-center justify-center gap-2 p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <FaMotorcycle className="text-lg" />
            <span className="font-medium">Add Motorcycle</span>
          </button>
          <button 
            onClick={() => navigate('/sales')}
            className="flex items-center justify-center gap-2 p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
          >
            <FaReceipt className="text-lg" />
            <span className="font-medium">New Sale</span>
          </button>
          <button 
            onClick={() => navigate('/stock')}
            className="flex items-center justify-center gap-2 p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <FaBox className="text-lg" />
            <span className="font-medium">Check Stock</span>
          </button>
          <button 
            onClick={() => navigate('/premiums')}
            className="flex items-center justify-center gap-2 p-4 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors"
          >
            <FaGift className="text-lg" />
            <span className="font-medium">จัดการของแถม</span>
          </button>
          <button 
            onClick={() => navigate('/dashboard')} // Placeholder for actual reports path if different
            className="flex items-center justify-center gap-2 p-4 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors"
          >
            <FaChartBar className="text-lg" />
            <span className="font-medium">Reports</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;