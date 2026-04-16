// Dashboard Component
import { useAuth } from '../../auth/hooks/useAuth';
import { motorcyclesAPI } from '../../motorcycles/services/motorcyclesApi';
import { useState, useEffect } from 'react';
import { formatNumber } from '../../../utils';

interface DashboardStats {
  totalMotorcycles: number;
  totalSales: number;
  totalStock: number;
  pendingOrders: number;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalMotorcycles: 0,
    totalSales: 0,
    totalStock: 0,
    pendingOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const motorcycles = await motorcyclesAPI.getAll();
      setStats({
        totalMotorcycles: motorcycles.length,
        totalSales: 0, // This would come from sales API
        totalStock: motorcycles.filter(m => m.cc > 100).length, // Example logic
        pendingOrders: 0, // This would come from orders API
      });
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color }: { title: string; value: number; icon: string; color: string }) => (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{formatNumber(value)}</p>
        </div>
        <div className={`text-4xl p-3 rounded-full ${color}`}>{icon}</div>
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
          Welcome back, {user?.first_name}! 👋
        </h1>
        <p className="text-gray-500 mt-2">
          Here's what's happening with your motorcycle business today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Motorcycles"
          value={stats.totalMotorcycles}
          icon="🏍️"
          color="bg-purple-100"
        />
        <StatCard
          title="Total Sales"
          value={stats.totalSales}
          icon="💰"
          color="bg-green-100"
        />
        <StatCard
          title="Total Stock"
          value={stats.totalStock}
          icon="📦"
          color="bg-blue-100"
        />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon="⏳"
          color="bg-orange-100"
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {[
            { action: 'New motorcycle added', time: '2 hours ago', icon: '🏍️' },
            { action: 'Order #1234 completed', time: '3 hours ago', icon: '✅' },
            { action: 'Stock updated for Wave 125i', time: '5 hours ago', icon: '📦' },
            { action: 'New customer registered', time: '1 day ago', icon: '👤' },
          ].map((activity, index) => (
            <div key={index} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg">
              <div className="text-2xl">{activity.icon}</div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">{activity.action}</p>
                <p className="text-sm text-gray-500">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex items-center justify-center gap-2 p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
            <span>🏍️</span>
            <span className="font-medium">Add Motorcycle</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
            <span>💰</span>
            <span className="font-medium">New Sale</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
            <span>📦</span>
            <span className="font-medium">Check Stock</span>
          </button>
          <button className="flex items-center justify-center gap-2 p-4 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors">
            <span>📊</span>
            <span className="font-medium">Reports</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;