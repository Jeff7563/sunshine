import { useState } from 'react';
import { 
  LayoutDashboard, 
  Car, 
  Ship, 
  FileText, 
  Settings, 
  Bell, 
  Search,
  Plus,
  ArrowUpRight,
  MoreVertical,
  Activity
} from 'lucide-react';
import './XiiDashboard.css';

// Mock Data
const IMPORT_STATS = [
  { id: 1, title: 'รถนำเข้าทั้งหมด', value: '142', change: '+12%', type: 'primary', icon: Car },
  { id: 2, title: 'อยู่ระหว่างเดินเรือ', value: '38', change: '+5%', type: 'warning', icon: Ship },
  { id: 3, title: 'ผ่านพิธีการศุลกากร', value: '104', change: '+18%', type: 'success', icon: FileText },
];

const RECENT_IMPORTS = [
  { id: 'IMP-2026-001', model: 'Porsche 911 GT3 RS', origin: 'Germany', status: 'In Transit', eta: '12 Aug 2026', customer: 'Khun Somchai' },
  { id: 'IMP-2026-002', model: 'Ferrari 296 GTB', origin: 'Italy', status: 'Customs Clearance', eta: '08 Jul 2026', customer: 'Showroom Stock' },
  { id: 'IMP-2026-003', model: 'Lamborghini Revuelto', origin: 'Italy', status: 'Delivered', eta: '01 Jul 2026', customer: 'Khun Nattapong' },
  { id: 'IMP-2026-004', model: 'McLaren 750S', origin: 'UK', status: 'In Transit', eta: '25 Aug 2026', customer: 'Khun Ploy' },
  { id: 'IMP-2026-005', model: 'Mercedes-AMG G 63', origin: 'Germany', status: 'Processing', eta: '15 Sep 2026', customer: 'Showroom Stock' },
];

export function XiiDashboard() {
  const [activeMenu, setActiveMenu] = useState('dashboard');

  return (
    <div className="xii-dashboard-wrapper">
      <div className="app-container">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon">
              <Car size={20} />
            </div>
            <div className="brand-text">AutoImport X</div>
          </div>

          <nav className="flex-col gap-2">
            <div className={`nav-item ${activeMenu === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveMenu('dashboard')}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </div>
            <div className={`nav-item ${activeMenu === 'shipments' ? 'active' : ''}`} onClick={() => setActiveMenu('shipments')}>
              <Ship size={20} />
              <span>Shipments</span>
            </div>
            <div className={`nav-item ${activeMenu === 'customs' ? 'active' : ''}`} onClick={() => setActiveMenu('customs')}>
              <FileText size={20} />
              <span>Customs</span>
            </div>
            <div className={`nav-item ${activeMenu === 'tracking' ? 'active' : ''}`} onClick={() => setActiveMenu('tracking')}>
              <Activity size={20} />
              <span>Tracking</span>
            </div>
          </nav>

          <div className="flex-col mt-auto pb-4 gap-2">
            <div className="nav-item">
              <Settings size={20} />
              <span>Settings</span>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {/* Topbar */}
          <header className="topbar">
            <div className="flex items-center gap-4 text-muted">
              <div className="glass-panel px-4 py-2 flex items-center gap-3 rounded-full" style={{ padding: '8px 16px', background: 'rgba(20,25,40,0.4)'}}>
                <Search size={18} />
                <input 
                  type="text" 
                  placeholder="Search shipments, models..." 
                  style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '250px' }}
                />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative cursor-pointer text-muted hover:text-white transition">
                <Bell size={20} />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></div>
              </div>
              <div className="h-8 w-px bg-white/10 mx-2"></div>
              <div className="flex items-center gap-3 cursor-pointer">
                <div className="flex-col text-right">
                  <span className="text-sm font-medium text-primary">Admin User</span>
                  <span className="text-xs text-muted">Import Specialist</span>
                </div>
                <img src="https://i.pravatar.cc/150?u=admin" alt="User" className="avatar" />
              </div>
            </div>
          </header>

          {/* Content Area */}
          <div className="content-area">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold text-primary mb-1">Dashboard</h1>
                <p className="text-sm text-secondary">Overview of all vehicle import operations</p>
              </div>
              <button className="btn btn-primary">
                <Plus size={18} />
                New Import Request
              </button>
            </div>

            {/* Stats Grid */}
            <div className="stat-grid">
              {IMPORT_STATS.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.id} className="glass-panel stat-card">
                    <div className="flex items-center justify-between">
                      <div className={`stat-icon-wrapper stat-icon-${stat.type}`}>
                        <Icon size={24} />
                      </div>
                      <div className="flex items-center gap-1 text-success text-sm font-medium bg-success/10 px-2 py-1 rounded-full" style={{background: 'rgba(16,185,129,0.1)'}}>
                        <ArrowUpRight size={14} />
                        {stat.change}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted text-sm mb-1">{stat.title}</div>
                      <div className="stat-value">{stat.value}</div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Table Section */}
            <div className="glass-panel p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-primary">Recent Imports</h2>
                <button className="text-muted hover:text-white transition">
                  <MoreVertical size={20} />
                </button>
              </div>
              
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Tracking ID</th>
                      <th>Vehicle Model</th>
                      <th>Origin</th>
                      <th>Customer</th>
                      <th>ETA</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_IMPORTS.map((item) => (
                      <tr key={item.id}>
                        <td className="font-medium text-white">{item.id}</td>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center">
                              <Car size={16} className="text-muted" />
                            </div>
                            {item.model}
                          </div>
                        </td>
                        <td>{item.origin}</td>
                        <td>{item.customer}</td>
                        <td>{item.eta}</td>
                        <td>
                          <span className={`badge badge-${
                            item.status === 'Delivered' ? 'success' : 
                            item.status === 'In Transit' ? 'primary' : 'warning'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default XiiDashboard;
