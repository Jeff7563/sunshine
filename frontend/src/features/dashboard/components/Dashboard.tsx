import { useEffect, useState } from 'react';
import { getSafeStorageItem } from '@/utils/theme';import HeroSection from './HeroSection';
import { ShoppingCart, Package, BarChart2, Settings, CreditCard, Search, Shield, GitBranch } from 'lucide-react';

const FEATURES = [
  {
    group: 'งานขาย',
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
    icon: ShoppingCart,
    items: [
      'ใบเสนอราคา (Quotation)',
      'การจองและมัดจำ',
      'ใบคำขอสินเชื่อ',
      'สัญญาเช่าซื้อ',
      'รับชำระงวด',
      'โอนย้ายสินค้า',
      'Cash Sales',
      'คืนเงินมัดจำ',
    ],
  },
  {
    group: 'คลังสินค้า',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    icon: Package,
    items: [
      'สต็อกรถมอเตอร์ไซค์',
      'โอนย้ายระหว่างสาขา',
      'รับสินค้าเข้าคลัง',
      'ตรวจนับสต็อก',
      'สอบถามสินค้าคงเหลือ',
      'ติดตามสถานะรถ',
    ],
  },
  {
    group: 'การเงิน & บัญชี',
    color: 'text-violet-500',
    bg: 'bg-violet-50',
    border: 'border-violet-100',
    icon: CreditCard,
    items: [
      'รับชำระเงิน',
      'ลูกหนี้การค้า',
      'ใบลดหนี้ (Credit Note)',
      'รายงานการเงิน',
      'ภาษีและเอกสาร',
    ],
  },
  {
    group: 'ของแถม & พรีเมี่ยม',
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    icon: GitBranch,
    items: [
      'จัดการของแถม',
      'อะไหล่สมนาคุณ',
      'ค่าเสื่อมราคา',
      'โอนย้ายของแถม',
      'รายงานพรีเมี่ยม',
    ],
  },
  {
    group: 'สอบถามข้อมูล',
    color: 'text-cyan-500',
    bg: 'bg-cyan-50',
    border: 'border-cyan-100',
    icon: Search,
    items: [
      'สอบถามสต็อกรถ',
      'สอบถามตามเงื่อนไข',
      'ติดตามรถระหว่างทาง',
      'รถพร้อมขาย',
      'สต็อก ณ วันที่',
    ],
  },
  {
    group: 'ตั้งค่าระบบ',
    color: 'text-slate-500',
    bg: 'bg-slate-50',
    border: 'border-slate-100',
    icon: Settings,
    items: [
      'ตั้งค่าองค์กร / สาขา',
      'ตั้งค่าสินค้า',
      'ตั้งค่าการขาย',
      'ตั้งค่าเอกสาร',
      'ตั้งค่าการเงิน',
      'ตั้งค่า Web / ธีม',
      'Scoring & Rejection',
    ],
  },
  {
    group: 'สิทธิ์และความปลอดภัย',
    color: 'text-red-500',
    bg: 'bg-red-50',
    border: 'border-red-100',
    icon: Shield,
    items: [
      'จัดการ User & Role',
      'Permission Matrix',
      'Template สิทธิ์',
      'Audit Log',
      'ประวัติการ Login',
      'System Monitor',
    ],
  },
  {
    group: 'รายงาน & วิเคราะห์',
    color: 'text-orange-500',
    bg: 'bg-orange-50',
    border: 'border-orange-100',
    icon: BarChart2,
    items: [
      'รายงานการขาย',
      'Report Builder',
      'Dashboard สรุปยอด',
      'ติดตาม KPI',
    ],
  },
];

const TECH_STACK = [
  { name: 'Rust', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/rust/rust-original.svg' },
  { name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { name: 'TypeScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg' },
  { name: 'PostgreSQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
  { name: 'Docker', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg' },
  { name: 'Tailwind', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg' },
  { name: 'Vite', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg' },
  { name: 'Linux', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg' },
  { name: 'Redis', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg' },
  { name: 'Grafana', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/grafana/grafana-original.svg' },
  { name: 'Jenkins', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jenkins/jenkins-original.svg' },
];

const Dashboard = () => {
  const [brandColor, setBrandColor] = useState('#f97316');

  useEffect(() => {
    const saved = getSafeStorageItem('primaryColor');
    if (saved) setBrandColor(saved);
  }, []);

  return (
    <div className="bg-white min-h-screen" style={{ '--brand-color': brandColor } as React.CSSProperties}>
      <HeroSection />



      {/* Features Section */}
      <section className="w-[calc(100vw-72px)] relative left-1/2 -translate-x-1/2 pt-8 pb-24">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
          <div className="mb-16 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-3">ความสามารถของระบบ</p>
              <h3 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight leading-tight">
                ครอบคลุมทุก<br className="sm:hidden" />กระบวนการธุรกิจ
              </h3>
            </div>
            <p className="text-sm text-zinc-400 max-w-xs sm:text-right">ทุก module เชื่อมต่อกันอัตโนมัติ ไม่ต้องกรอกข้อมูลซ้ำ</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-100 border border-zinc-100 rounded-2xl overflow-hidden">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.group} className="bg-white p-7 flex flex-col gap-5 transition-colors group relative overflow-hidden">
                  <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-zinc-200 group-hover:w-full transition-all duration-500 ease-out group-hover:bg-[var(--brand-color)]" />
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-zinc-300 group-hover:text-[var(--brand-color)] transition-colors" />
                    <span className="text-sm font-medium text-zinc-500">{feat.group}</span>
                  </div>
                  <ul className="flex flex-col gap-2">
                    {feat.items.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-[12px] text-zinc-400 font-normal">
                        <span className="w-[3px] h-[3px] rounded-full bg-zinc-200 flex-shrink-0 group-hover:bg-[var(--brand-color)] transition-colors" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="w-[calc(100vw-72px)] relative left-1/2 -translate-x-1/2 py-6 border-t border-zinc-100 overflow-hidden">
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .marquee-track {
            display: flex;
            width: max-content;
            animation: marquee 50s linear infinite;
          }
          .track-wrapper:hover .marquee-track {
            animation-play-state: paused;
          }
          .sweep-mask {
            -webkit-mask-image: linear-gradient(90deg, transparent 0%, transparent 40%, black 50%, transparent 60%, transparent 100%);
            -webkit-mask-size: 200% 100%;
            -webkit-mask-repeat: no-repeat;
            animation: sweepMask 4s infinite linear;
          }
          @keyframes sweepMask {
            0% { -webkit-mask-position: 150% 0; }
            100% { -webkit-mask-position: -50% 0; }
          }
        `}</style>
        <div className="relative track-wrapper group/track">
          {/* Grayscale layer */}
          <div className="marquee-track">
            {[...TECH_STACK, ...TECH_STACK, ...TECH_STACK, ...TECH_STACK].map((tech, i) => (
              <div key={i} className="group/logo flex items-center justify-center px-10 cursor-default">
                <img
                  src={tech.icon}
                  alt={tech.name}
                  className="w-9 h-9 object-contain grayscale opacity-15 group-hover/track:grayscale-0 group-hover/track:opacity-100 group-hover/logo:scale-125 group-hover/logo:drop-shadow-[0_8px_16px_rgba(0,0,0,0.12)] transition-all duration-300"
                />
              </div>
            ))}
          </div>

          {/* Colored layer wrapper with sweeping mask */}
          <div className="absolute inset-0 pointer-events-none sweep-mask group-hover/track:opacity-0 transition-opacity duration-300">
            <div className="marquee-track">
              {[...TECH_STACK, ...TECH_STACK, ...TECH_STACK, ...TECH_STACK].map((tech, i) => (
                <div key={i} className="flex items-center justify-center px-10 cursor-default">
                  <img
                    src={tech.icon}
                    alt={tech.name}
                    className="w-9 h-9 object-contain scale-110 drop-shadow-[0_8px_16px_rgba(0,0,0,0.12)] transition-all duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


    </div>
  );
};

export default Dashboard;
