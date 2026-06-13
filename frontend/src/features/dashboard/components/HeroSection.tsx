import { PageTitle, SectionTitle } from '@/components';
import React from 'react';

const HeroSection: React.FC = () => {
  return (
    <section id="hero" className="w-screen relative left-1/2 -translate-x-1/2 pt-12 pb-20 md:py-24 bg-gradient-to-b from-zinc-50 via-white to-white overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60"></div>

      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Hero Left: Content */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start">
            <div className="w-fit">
              <PageTitle className="flex flex-col items-center lg:items-start text-zinc-900">
                <span className="text-xl sm:text-2xl lg:text-3xl font-semibold tracking-wide text-zinc-800 mb-[-2px] sm:mb-[-4px] lg:mb-[-8px] z-10 w-full lg:w-auto text-left lg:ml-1">
                  ยินดีต้อนรับเข้าสู่ระบบ
                </span>
                <span className="text-5xl sm:text-6xl lg:text-[7.5rem] font-black tracking-normal leading-[0.9] text-transparent bg-clip-text bg-gradient-to-r from-zinc-900 via-zinc-700 to-primary-500">
                  UIUKH
                </span>
              </PageTitle>

              {/* Real-time Stats */}
              <div className="grid grid-cols-3 gap-4 pt-10 mt-6 border-t border-zinc-200 w-full">
                <div className="flex flex-col items-center text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900 mb-1">0</p>
                  <p className="text-xs text-zinc-500">รถพร้อมขายทั้งหมด</p>
                </div>
                <div className="flex flex-col items-center text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-primary-500 mb-1">0</p>
                  <p className="text-xs text-zinc-500">รายการรอโอนย้าย</p>
                </div>
                <div className="flex flex-col items-center text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900 mb-1">0</p>
                  <p className="text-xs text-zinc-500">สาขาที่ออนไลน์</p>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Right: Brand/Logo Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto lg:ml-auto lg:mr-0 w-full max-w-[420px] aspect-square rounded-3xl bg-white border border-zinc-200 p-8 flex flex-col justify-between overflow-hidden shadow-xl">
              {/* Decorative Orange Light Core */}
              <div className="absolute -right-20 -bottom-20 w-60 h-60 bg-primary-500/10 blur-[80px] rounded-full"></div>

              {/* Top details */}
              <div className="flex justify-between items-start z-10">
                <div>
                  <span className="text-zinc-400 text-xs uppercase tracking-widest font-bold">System Identity</span>
                  <SectionTitle as="h3" className="text-xl font-extrabold text-zinc-900 mt-1">UNGKUIHENG ERP</SectionTitle>
                </div>
                <span className="bg-green-500/10 text-green-600 border border-green-500/20 text-[10px] font-black px-2.5 py-1 rounded-full uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> ONLINE
                </span>
              </div>

              {/* Center Logo */}
              <div className="my-8 flex justify-center items-center z-10 flex-1">
                {/* 
                  Note: Please save the uploaded logo as "logo.png" inside the "public" folder of your React project 
                  for it to display correctly here. 
                */}
                <img src="/logo.png" alt="อึ้งกุ่ยฮง UNGKUIHENG" className="w-full max-w-[280px] object-contain" />
              </div>

              {/* Bottom details */}
              <div className="border-t border-zinc-100 pt-5 z-10">
                <div className="flex flex-wrap gap-2">
                  <span className="bg-zinc-50 border border-zinc-100 px-2 py-1.5 rounded-md text-[11px] text-zinc-600 font-medium">
                    <i className="fa-solid fa-code-branch text-primary-500 mr-1.5"></i> Version 0.0.1
                  </span>
                </div>
              </div>
            </div>


          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
