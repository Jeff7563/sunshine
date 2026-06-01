import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';
import { motorcyclesAPI } from '../../motorcycles/services/motorcyclesApi';
import { useState, useEffect } from 'react';
import { FaMotorcycle, FaReceipt, FaBox, FaClock, FaArrowRight, FaGift, FaBell, FaTriangleExclamation } from 'react-icons/fa6';
import MetricCard from './MetricCard';
import HeroSection from './HeroSection';
import BrandValues from './BrandValues';
import InventorySection from './InventorySection';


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
        totalSales: 128, // ui
        totalStock: motorcycles.filter(m => m.cc > 100).length || 45, 
        totalPremiums: 52,
        pendingOrders: 12, 
      });
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <HeroSection />
      
      <div className="p-8">
        <BrandValues />
        


      <InventorySection />
      </div>
    </div>
  );
};

export default Dashboard;