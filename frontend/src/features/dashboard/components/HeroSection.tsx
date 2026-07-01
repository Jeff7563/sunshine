import { PageTitle } from '@/components';
import React from 'react';
import { getSafeStorageItem } from '@/utils/theme';
import { rbacAPI } from '@/regionAPI/rbac/api';

const HeroSection: React.FC = () => {
  const [brandColor, setBrandColor] = React.useState('#f97316');
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null);
  const [browserTitle, setBrowserTitle] = React.useState('UIUKH');
  const [totalUsers, setTotalUsers] = React.useState<number | null>(null);
  const [activeUsers, setActiveUsers] = React.useState<number | null>(null);

  React.useEffect(() => { 
    const savedColor = getSafeStorageItem('primaryColor');
    const savedLogo = getSafeStorageItem('logoUrl');
    const savedTitle = getSafeStorageItem('browserTitle');

    if (savedColor) setBrandColor(savedColor);
    if (savedLogo) setLogoUrl(savedLogo);
    if (savedTitle) setBrowserTitle(savedTitle);

    rbacAPI.listUsers().then((users: any[]) => {
      setTotalUsers(users.length);
      setActiveUsers(users.filter((u: any) => u.is_active).length);
    }).catch(() => {});
  }, []);

  return (
    <section id="hero" className="w-[calc(100vw-72px)] relative left-1/2 -translate-x-1/2 pt-20 pb-28 md:pt-32 md:pb-40 bg-gradient-to-b from-zinc-50 via-white to-white overflow-hidden">
      
      {/* Style block สำหรับการรันไฟวิ่งสั้นๆ ตามแนวเส้น Y และ X ของตาราง */}
      <style>{`
        @keyframes grid-run-h {
          0% { left: -20%; opacity: 0; }
          10% { opacity: 0.8; }
          90% { opacity: 0.8; }
          100% { left: 120%; opacity: 0; }
        }
        @keyframes grid-run-v {
          0% { top: -20%; opacity: 0; }
          10% { opacity: 0.8; }
          90% { opacity: 0.8; }
          100% { top: 120%; opacity: 0; }
        }
      `}</style>

      {/* Background Grid Pattern (ตารางกริดด้านหลัง) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50"></div>

      {/* Grid Scan Lines - ขีดไฟเลเซอร์สั้นๆ วิ่งตามแนวเส้นตารางนอนและตั้งจริงช้าๆ ความเร็วสลับกัน */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]">
        
        {/* === แนวนอน (Horizontal Lines) === */}
        {/* Y = 4rem = 64px */}
        <div 
          className="absolute h-[1.5px] w-[180px] blur-[0.5px] animate-[grid-run-h_14s_infinite_linear]"
          style={{
            top: '4rem',
            background: `linear-gradient(to right, transparent, ${brandColor}, transparent)`,
            animationDelay: '3s'
          }}
        />

        {/* Y = 8rem = 128px */}
        <div 
          className="absolute h-[1.5px] w-[180px] blur-[0.5px] animate-[grid-run-h_16s_infinite_linear]"
          style={{
            top: '8rem',
            background: `linear-gradient(to right, transparent, ${brandColor}, transparent)`
          }}
        />
        
        {/* Y = 12rem = 192px */}
        <div 
          className="absolute h-[1.5px] w-[180px] blur-[0.5px] animate-[grid-run-h_10s_infinite_linear]"
          style={{
            top: '12rem',
            background: `linear-gradient(to right, transparent, ${brandColor}, transparent)`,
            animationDelay: '7s'
          }}
        />

        {/* Y = 16rem = 256px */}
        <div 
          className="absolute h-[1.5px] w-[180px] blur-[0.5px] animate-[grid-run-h_12s_infinite_linear]"
          style={{
            top: '16rem',
            background: `linear-gradient(to right, transparent, ${brandColor}, transparent)`,
            animationDelay: '5s'
          }}
        />

        {/* Y = 20rem = 320px */}
        <div 
          className="absolute h-[1.5px] w-[180px] blur-[0.5px] animate-[grid-run-h_18s_infinite_linear]"
          style={{
            top: '20rem',
            background: `linear-gradient(to right, transparent, ${brandColor}, transparent)`,
            animationDelay: '1s'
          }}
        />

        {/* Y = 24rem = 384px */}
        <div 
          className="absolute h-[1.5px] w-[180px] blur-[0.5px] animate-[grid-run-h_20s_infinite_linear]"
          style={{
            top: '24rem',
            background: `linear-gradient(to right, transparent, ${brandColor}, transparent)`,
            animationDelay: '10s'
          }}
        />

        {/* Y = 28rem = 448px */}
        <div 
          className="absolute h-[1.5px] w-[180px] blur-[0.5px] animate-[grid-run-h_13s_infinite_linear]"
          style={{
            top: '28rem',
            background: `linear-gradient(to right, transparent, ${brandColor}, transparent)`,
            animationDelay: '11s'
          }}
        />

        {/* === แนวตั้ง (Vertical Lines) === */}
        {/* X = 4rem = 64px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_15s_infinite_linear]"
          style={{
            left: '4rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '5s'
          }}
        />

        {/* X = 12rem = 192px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_18s_infinite_linear]"
          style={{
            left: '12rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '2s'
          }}
        />

        {/* X = 20rem = 320px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_14s_infinite_linear]"
          style={{
            left: '20rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '8s'
          }}
        />

        {/* X = 28rem = 448px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_14s_infinite_linear]"
          style={{
            left: '28rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '7s'
          }}
        />

        {/* X = 36rem = 576px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_21s_infinite_linear]"
          style={{
            left: '36rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '2s'
          }}
        />

        {/* X = 44rem = 704px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_22s_infinite_linear]"
          style={{
            left: '44rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '11s'
          }}
        />

        {/* X = 52rem = 832px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_19s_infinite_linear]"
          style={{
            left: '52rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '6s'
          }}
        />

        {/* X = 60rem = 960px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_15s_infinite_linear]"
          style={{
            left: '60rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '4s'
          }}
        />

        {/* X = 68rem = 1088px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_13s_infinite_linear]"
          style={{
            left: '68rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '8s'
          }}
        />

        {/* X = 76rem = 1216px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_25s_infinite_linear]"
          style={{
            left: '76rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '9s'
          }}
        />

        {/* X = 84rem = 1344px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_20s_infinite_linear]"
          style={{
            left: '84rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '11s'
          }}
        />

        {/* X = 92rem = 1472px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_17s_infinite_linear]"
          style={{
            left: '92rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '13s'
          }}
        />

        {/* X = 100rem = 1600px */}
        <div 
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_15s_infinite_linear]"
          style={{
            left: '100rem',
            background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`,
            animationDelay: '5s'
          }}
        />
      </div>

      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Hero Left: Content */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start">
            <div className="w-fit scale-100 sm:scale-110 lg:scale-[1.2] lg:ml-6 origin-center lg:origin-left transition-transform duration-500">
              <PageTitle className="flex flex-col items-center lg:items-start text-zinc-900">
                <span className="text-xl sm:text-2xl lg:text-3xl font-semibold tracking-wide text-zinc-800 mb-[-2px] sm:mb-[-4px] lg:mb-[-8px] z-10 w-full lg:w-auto text-left lg:ml-1">
                  ยินดีต้อนรับเข้าสู่ระบบ
                </span>
                <span 
                  className="text-5xl sm:text-6xl lg:text-[7.5rem] font-black tracking-normal leading-[0.9] text-transparent bg-clip-text transition-all duration-500"
                  style={{
                    backgroundImage: `linear-gradient(to right, #18181b, #3f3f46, ${brandColor})`
                  }}
                >
                  {browserTitle}
                </span>
              </PageTitle>

              {/* Real-time Stats */}
              <div className="grid grid-cols-3 gap-4 pt-10 mt-6 border-t border-zinc-200/80 w-full">
                <div className="flex flex-col items-center text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900 mb-1">0</p>
                  <p className="text-xs text-zinc-500">รถพร้อมขายทั้งหมด</p>
                </div>
                <div className="flex flex-col items-center text-center">
                  <p
                    className="text-2xl sm:text-3xl font-extrabold mb-1 transition-colors duration-500"
                    style={{ color: brandColor }}
                  >
                    0
                  </p>
                  <p className="text-xs text-zinc-500">รายการรอโอนย้าย</p>
                </div>
                <div className="flex flex-col items-center text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900 mb-1">
                    {totalUsers ?? '—'}
                  </p>
                  <p className="text-xs text-zinc-500">
                    ผู้ใช้งานทั้งหมด
                    {activeUsers !== null && (
                      <span className="ml-1" style={{ color: brandColor }}>({activeUsers} active)</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Right: Brand/Logo (Borderless & Glow-free clean representation) */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[300px]">
            {/* Floating Logo Area (No cards, no color background circles) */}
            <div className="relative z-10 flex flex-col items-center justify-center p-6 transition-all duration-500 select-none origin-center scale-100 sm:scale-110 lg:scale-[1.3] hover:scale-105 sm:hover:scale-[1.15] lg:hover:scale-[1.4]">
              {logoUrl ? (
                <img 
                  src={logoUrl} 
                  alt="Brand Logo" 
                  className="w-full max-w-[320px] object-contain max-h-[160px]" 
                />
              ) : (
                <div 
                  className="w-48 h-48 rounded-[2rem] flex items-center justify-center font-black text-white text-8xl transition-all duration-500"
                  style={{ backgroundColor: brandColor }}
                >
                  {browserTitle.charAt(0)}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
