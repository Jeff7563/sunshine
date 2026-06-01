import React from 'react';

const HeroSection: React.FC = () => {
  return (
    <section id="hero" className="relative pt-12 pb-20 md:py-24 bg-gradient-to-b from-zinc-50 via-white to-white overflow-hidden rounded-t-3xl">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left: Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight text-zinc-900">
              ยินดีต้อนรับเข้าสู่ระบบ<br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-900 via-zinc-700 to-orange-500">
                MOTO DISTRIBUTION
              </span>
            </h1>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <a href="#inventory" className="w-full sm:w-auto px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30">
                <i className="fa-solid fa-warehouse"></i> สำรวจคลังสินค้า
              </a>
              <a href="#inventory" className="w-full sm:w-auto px-8 py-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 hover:text-zinc-900 font-bold rounded-xl border border-zinc-200 transition-all flex items-center justify-center gap-2">
                <i className="fa-solid fa-magnifying-glass"></i> ค้นหาอะไหล่ตามรุ่น
              </a>
            </div>

            {/* Trust Stats */}
            <div className="grid grid-cols-3 gap-4 pt-10 border-t border-zinc-200 max-w-md mx-auto lg:mx-0">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900">1,500+</p>
                <p className="text-xs text-zinc-500">มอเตอร์ไซค์ในสต็อก</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-orange-500">50k+</p>
                <p className="text-xs text-zinc-500">รายการอะไหล่แท้</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900">100%</p>
                <p className="text-xs text-zinc-500">ของแถมแท้แบรนด์ดัง</p>
              </div>
            </div>
          </div>

          {/* Hero Right: SVG Graphic of Modern Superbike & Premium Helmet Grid */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto w-full max-w-[420px] aspect-square rounded-3xl bg-white border border-zinc-200 p-8 flex flex-col justify-between overflow-hidden group shadow-xl">
              {/* Decorative Orange Light Core */}
              <div className="absolute -right-20 -bottom-20 w-60 h-60 bg-orange-500/10 blur-[80px] rounded-full"></div>

              {/* Top details */}
              <div className="flex justify-between items-start z-10">
                <div>
                  <span className="text-zinc-400 text-xs uppercase tracking-widest font-bold">Featured Product</span>
                  <h3 className="text-xl font-extrabold text-zinc-900 mt-1">APEX SPORT STER</h3>
                </div>
                <span className="bg-orange-500/10 text-orange-600 border border-orange-500/20 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                  IN STOCK
                </span>
              </div>

              {/* Vector Representation / Graphic (Motorbike Dynamic Lineart) */}
              <div className="my-6 flex justify-center items-center z-10">
                <svg className="w-64 h-36 text-zinc-400 group-hover:text-orange-500 transition-colors duration-500" viewBox="0 0 100 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="20" cy="35" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3,1" />
                  <circle cx="20" cy="35" r="5" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="80" cy="35" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3,1" />
                  <circle cx="80" cy="35" r="5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M20 35 L38 35 L50 20 L75 20 L80 35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M38 35 L50 12 L70 12 L80 35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M20 35 L32 15 L50 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M20 35 L30 10 L35 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M40 38 L60 38 L65 33" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>

              {/* Bottom details / Features */}
              <div className="border-t border-zinc-100 pt-4 z-10">
                <div className="flex justify-between items-center text-xs text-zinc-500">
                  <span>เครื่องยนต์: <strong className="text-zinc-900">1000 cc</strong></span>
                  <span>ความจุถังน้ำมัน: <strong className="text-zinc-900">17 ลิตร</strong></span>
                </div>
                <div className="mt-3 flex gap-2">
                  <span className="bg-zinc-50 border border-zinc-100 px-2 py-1 rounded-md text-[10px] text-zinc-600 font-medium flex items-center gap-1.5">
                    <i className="fa-solid fa-gift text-orange-500"></i> ฟรีหมวกกันน็อค Carbon
                  </span>
                  <span className="bg-zinc-50 border border-zinc-100 px-2 py-1 rounded-md text-[10px] text-zinc-600 font-medium flex items-center gap-1.5">
                    <i className="fa-solid fa-shield-halved text-orange-500"></i> ประกันภัยชั้น 1
                  </span>
                </div>
              </div>
            </div>

            {/* Mini floating card (Helmet preview) */}
            <div className="absolute -bottom-6 -left-6 sm:left-4 bg-white border border-zinc-200 p-4 rounded-2xl flex items-center gap-4 shadow-2xl max-w-[200px] z-20 animate-bounce" style={{animationDuration: '3s'}}>
              <div className="bg-orange-500/10 text-orange-500 p-3 rounded-xl">
                <i className="fa-solid fa-hard-hat text-2xl"></i>
              </div>
              <div>
                <p className="text-xs text-zinc-500 font-semibold">แถมฟรีเกรดแข่ง</p>
                <h4 className="text-sm font-black text-zinc-900">Carbon Pro F1</h4>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
