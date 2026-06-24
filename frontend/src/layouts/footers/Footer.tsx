import { BodyText, SectionTitle } from '@/components';
import React from 'react';
import { Link } from 'react-router-dom';
import { getSafeStorageItem } from '@/utils/theme';
import { TbWorld, TbShieldCheck, TbPhoneCall, TbHelp, TbSettings, TbLayoutGrid } from 'react-icons/tb';

const Footer: React.FC = () => {
  const [brandColor, setBrandColor] = React.useState('#f97316');
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null);
  const [browserTitle, setBrowserTitle] = React.useState('UIUKH');
  const [copyright, setCopyright] = React.useState('');

  React.useEffect(() => {
    const savedColor = getSafeStorageItem('primaryColor');
    const savedLogo = getSafeStorageItem('logoUrl');
    const savedTitle = getSafeStorageItem('browserTitle');
    const savedCopyright = getSafeStorageItem('copyrightText');

    if (savedColor) setBrandColor(savedColor);
    if (savedLogo) setLogoUrl(savedLogo);
    if (savedTitle) setBrowserTitle(savedTitle);
    
    setCopyright(
      savedCopyright || `Management System \u00a9 ${new Date().getFullYear()} ${savedTitle || 'UIUKH'}. All rights reserved.`
    );
  }, []);

  const renderSplitTitle = (title: string) => {
    if (!title) return null;
    if (title.includes(' ')) {
      const words = title.split(' ');
      const lastWord = words.pop();
      const mainPart = words.join(' ') + ' ';
      return (
        <>
          <span>{mainPart}</span>
          <span style={{ color: brandColor }}>{lastWord}</span>
        </>
      );
    }
    const splitIndex = title.length > 3 ? title.length - 3 : title.length - 1;
    if (splitIndex <= 0) {
      return <span style={{ color: brandColor }}>{title}</span>;
    }
    const mainPart = title.substring(0, splitIndex);
    const lastPart = title.substring(splitIndex);
    return (
      <>
        <span>{mainPart}</span>
        <span style={{ color: brandColor }}>{lastPart}</span>
      </>
    );
  };

  return (
    <footer className="relative bg-zinc-900 text-zinc-400 border-t border-zinc-800 pt-16 pb-8 mt-auto overflow-hidden">
      
      {/* Decorative Brand Glow background */}
      <div 
        className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full blur-[100px] opacity-10 pointer-events-none"
        style={{ backgroundColor: brandColor }}
      />
      <div 
        className="absolute -left-20 -top-20 w-80 h-80 rounded-full blur-[100px] opacity-5 pointer-events-none"
        style={{ backgroundColor: brandColor }}
      />

      <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-12 relative z-10">
        
        {/* Top 4-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-zinc-800">
          
          {/* Column 1: System Brand Info (Col span 4) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              {logoUrl ? (
                <div className="bg-white/95 p-2 rounded-xl border border-zinc-700/50 shadow-sm">
                  <img 
                    src={logoUrl} 
                    alt="Logo" 
                    className="h-8 object-contain max-w-[140px]" 
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/branding/logos/default-logo.png';
                    }}
                  />
                </div>
              ) : (
                <div 
                  className="h-10 w-10 rounded-xl text-white font-black text-xl flex items-center justify-center shadow-lg"
                  style={{ 
                    backgroundColor: brandColor,
                    boxShadow: `0 8px 20px -6px ${brandColor}50`
                  }}
                >
                  {browserTitle.charAt(0)}
                </div>
              )}
              <div className="leading-tight">
                <SectionTitle as="span" className="text-sm font-extrabold uppercase tracking-wider text-white">
                  {renderSplitTitle(browserTitle)}
                </SectionTitle>
                <BodyText className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Control Center</BodyText>
              </div>
            </div>
            
            <BodyText className="text-[11.5px] text-zinc-400 leading-relaxed max-w-sm">
              ระบบสารสนเทศเพื่อการจัดการทรัพยากรองค์กร (ERP) โซลูชันควบคุมสต็อกสินค้า การเงิน และการจัดจำหน่ายยานยนต์อย่างมืออาชีพ
            </BodyText>

            <div className="flex items-center gap-2 bg-zinc-950/40 w-fit px-3 py-1.5 rounded-lg border border-zinc-800">
              <TbShieldCheck size={14} className="text-emerald-500 shrink-0" />
              <BodyText as="span" className="text-[10px] text-zinc-500 font-bold">ความปลอดภัย SSL 256-Bit</BodyText>
            </div>
          </div>

          {/* Column 2: Parameters (Col span 3) */}
          <div className="lg:col-span-3 space-y-4">
            <BodyText as="span" className="text-xs font-semibold uppercase text-zinc-200 tracking-wider block">การตั้งค่าระบบ</BodyText>
            <ul className="space-y-2.5">
              <li>
                <Link to="/parameters/setup-web" className="hover:text-white flex items-center gap-1.5 transition-colors group">
                  <TbSettings size={14} style={{ color: brandColor }} className="shrink-0" />
                  <BodyText as="span" className="text-[12px] text-zinc-400 group-hover:text-white transition-colors">จัดการเว็บและแบรนดิ้ง</BodyText>
                </Link>
              </li>
              <li>
                <Link to="/parameters/setup-branch" className="hover:text-white flex items-center gap-1.5 transition-colors group">
                  <TbWorld size={14} className="opacity-70 shrink-0" />
                  <BodyText as="span" className="text-[12px] text-zinc-400 group-hover:text-white transition-colors">ตั้งค่าสาขาและเครือข่าย</BodyText>
                </Link>
              </li>
              <li>
                <Link to="/parameters/setup-product" className="hover:text-white flex items-center gap-1.5 transition-colors group">
                  <TbLayoutGrid size={14} className="opacity-70 shrink-0" />
                  <BodyText as="span" className="text-[12px] text-zinc-400 group-hover:text-white transition-colors">ตั้งค่าโมเดลและสินค้า</BodyText>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Core Modules (Col span 3) */}
          <div className="lg:col-span-3 space-y-4">
            <BodyText as="span" className="text-xs font-semibold uppercase text-zinc-200 tracking-wider block">โมดูลงานหลัก</BodyText>
            <ul className="space-y-2.5">
              <li>
                <Link to="/stock" className="hover:text-white flex items-center gap-1.5 transition-colors group">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 shrink-0 group-hover:bg-white transition-colors"></span>
                  <BodyText as="span" className="text-[12px] text-zinc-400 group-hover:text-white transition-colors">ระบบบริหารสต็อกรถยนต์</BodyText>
                </Link>
              </li>
              <li>
                <Link to="/sales" className="hover:text-white flex items-center gap-1.5 transition-colors group">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 shrink-0 group-hover:bg-white transition-colors"></span>
                  <BodyText as="span" className="text-[12px] text-zinc-400 group-hover:text-white transition-colors">ระบบงานขายและใบเสนอราคา</BodyText>
                </Link>
              </li>
              <li>
                <Link to="/finance" className="hover:text-white flex items-center gap-1.5 transition-colors group">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 shrink-0 group-hover:bg-white transition-colors"></span>
                  <BodyText as="span" className="text-[12px] text-zinc-400 group-hover:text-white transition-colors">ระบบบัญชีและการเงิน</BodyText>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Help (Col span 2) */}
          <div className="lg:col-span-2 space-y-4">
            <BodyText as="span" className="text-xs font-semibold uppercase text-zinc-200 tracking-wider block">ฝ่ายบริการช่วยเหลือ</BodyText>
            <ul className="space-y-2.5">
              <li>
                <span className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer group">
                  <TbPhoneCall size={14} className="text-emerald-500 shrink-0" />
                  <BodyText as="span" className="text-[12px] text-zinc-400 group-hover:text-white transition-colors">IT Support Center</BodyText>
                </span>
              </li>
              <li>
                <span className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer group">
                  <TbHelp size={14} className="text-sky-500 shrink-0" />
                  <BodyText as="span" className="text-[12px] text-zinc-400 group-hover:text-white transition-colors">คู่มือแนะนำการใช้</BodyText>
                </span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Credit */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 select-none">
          <BodyText className="text-[11px] text-zinc-500">{copyright}</BodyText>
          <div className="flex items-center gap-2">
            <BodyText as="span" className="text-[11px] text-zinc-500">Powered by</BodyText>
            <SectionTitle as="span" className="text-white font-extrabold uppercase tracking-wide text-[11px]">
              {renderSplitTitle(browserTitle)}
            </SectionTitle>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
