import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';
import { motorcyclesAPI } from '../../motorcycles/services/motorcyclesApi';
import { useState, useEffect } from 'react';
import { FaMotorcycle, FaReceipt, FaBox, FaClock, FaArrowRight, FaGift, FaBell, FaTriangleExclamation } from 'react-icons/fa6';
import MetricCard from './MetricCard';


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
        totalSales: 128, // Mock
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
    <div className="p-8 bg-stone-50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-stone-900 tracking-tight">
            ยินดีต้อนรับ, คุณ{account?.acc_fname}
          </h1>
          <p className="text-stone-500 font-medium mt-1">
            สรุปภาพรวมการดำเนินงานประจำวันที่ {new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-white px-4 py-2 rounded-xl border border-stone-200 shadow-sm flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[11px] font-bold text-stone-600 uppercase tracking-widest">System Online</span>
          </div>
          <button className="bg-white p-2.5 rounded-xl border border-stone-200 shadow-sm hover:bg-stone-50 transition-colors relative">
            <FaBell className="text-stone-400" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full border-2 border-white" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <MetricCard
          title="ยอดขายสะสมเดือนนี้"
          value={stats.totalSales}
          icon={FaReceipt}
          trend={{ value: 12, isUp: true }}
          suffix="คัน"
          loading={loading}
        />
        <MetricCard
          title="จำนวนรถทั้งหมด"
          value={stats.totalMotorcycles}
          icon={FaMotorcycle}
          trend={{ value: 4, isUp: true }}
          suffix="คัน"
          loading={loading}
        />
        <MetricCard
          title="ของแถมคงเหลือ"
          value={stats.totalPremiums}
          icon={FaGift}
          trend={{ value: 2, isUp: false }}
          loading={loading}
        />
        <MetricCard
          title="รายการรออนุมัติ"
          value={stats.pendingOrders}
          icon={FaClock}
          loading={loading}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Stock & Alerts */}
        <div className="space-y-8">
          {/* Low Stock Alerts */}
          <div className="bg-white rounded-2xl p-8 border border-stone-200 shadow-sm h-full">
            <h3 className="text-lg font-bold text-stone-900 mb-6 flex items-center gap-3">
              <span className="p-2 bg-red-50 text-red-600 rounded-lg">
                <FaTriangleExclamation />
              </span>
              รถที่ต้องเติมสต็อกเร่งด่วน
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-[11px] font-bold text-red-600 ml-auto">3</span>
            </h3>
            
            <div className="space-y-4">
              {[
                { model: 'Honda Wave 110i', count: 2, status: 'วิกฤต', date: 'อัปเดต 10 นาทีที่แล้ว' },
                { model: 'Yamaha Grand Filano', count: 4, status: 'ต่ำ', date: 'อัปเดต 1 ชม. ที่แล้ว' },
                { model: 'Honda Giorno+', count: 3, status: 'ต่ำ', date: 'อัปเดต 2 ชม. ที่แล้ว' },
                { model: 'Honda PCX 160', count: 5, status: 'ควรระวัง', date: 'อัปเดต 3 ชม. ที่แล้ว' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-stone-50 border border-stone-100 hover:border-stone-200 transition-colors">
                  <div className="space-y-1">
                    <p className="text-[14px] font-bold text-stone-800">{item.model}</p>
                    <p className="text-[11px] font-medium text-stone-400">{item.date}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[13px] font-bold text-stone-900">{item.count} คัน</p>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      item.status === 'วิกฤต' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => navigate('/stock')}
              className="w-full mt-8 py-3 text-stone-500 font-bold text-[13px] hover:text-stone-900 transition-colors flex items-center justify-center gap-2"
            >
              ดูรายละเอียดสต็อกทั้งหมด
              <FaArrowRight className="text-xs" />
            </button>
          </div>
        </div>

        {/* Right Column: Recent Activity */}
        <div className="bg-white rounded-2xl p-8 border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-3">
              <span className="p-2 bg-stone-100 text-stone-600 rounded-lg">
                <FaClock />
              </span>
              กิจกรรมล่าสุดในระบบ
            </h2>
          </div>
          
          <div className="space-y-6">
            {[
              { action: 'ขายรถ Honda Wave 125i', user: 'สมชาย (ฝ่ายขาย)', time: '2 นาทีที่แล้ว', icon: FaReceipt, color: 'text-orange-600 bg-orange-50 border-orange-100' },
              { action: 'รับรถเข้าสต็อก 5 คัน', user: 'วิชัย (คลังสินค้า)', time: '45 นาทีที่แล้ว', icon: FaBox, color: 'text-stone-600 bg-stone-50 border-stone-100' },
              { action: 'แก้ไขข้อมูลของแถม (หมวกกันน็อค)', user: 'นารี (พัสดุ)', time: '2 ชั่วโมงที่แล้ว', icon: FaGift, color: 'text-stone-600 bg-stone-50 border-stone-100' },
              { action: 'ตรวจสอบความถูกต้องสต็อกรายวัน', user: 'ระบบอัตโนมัติ', time: '5 ชั่วโมงที่แล้ว', icon: FaMotorcycle, color: 'text-stone-600 bg-stone-50 border-stone-100' },
              { action: 'ยกเลิกรายการจอง #BK-9921', user: 'ปราณี (ฝ่ายขาย)', time: '6 ชั่วโมงที่แล้ว', icon: FaTriangleExclamation, color: 'text-red-600 bg-red-50 border-red-100' },
            ].map((activity, index) => (
              <div key={index} className="flex gap-4 group">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${activity.color}`}>
                  <activity.icon className="text-sm" />
                </div>
                <div className="flex-1 border-b border-stone-50 pb-5 last:border-0 last:pb-0">
                  <p className="text-[13px] font-bold text-stone-800 leading-tight mb-1">{activity.action}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-stone-400 uppercase">{activity.user}</span>
                    <span className="text-[10px] text-stone-200">•</span>
                    <span className="text-[10px] text-stone-400 font-medium">{activity.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;