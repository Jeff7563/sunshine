import { PageTitle } from '@/components';
import React from 'react';
import { getSafeStorageItem } from '@/utils/ui/theme';
import { MapPin } from 'lucide-react';
import type { PresenceUser } from '@/regionAPI/presence/queries';
import type { HeroStatTile } from '../view/useDashboardData';
import HeroOnlinePresence from './HeroOnlinePresence';
type HeroSectionProps = {
  companyLabel: string;
  branchLabel: string;
  displayName: string;
  isHqView: boolean;
  statTiles: HeroStatTile[];
  onlineUsers?: PresenceUser[];
  myPresenceId?: string;
  myUserCode?: string;
  loading?: boolean;
};

const HeroSection: React.FC<HeroSectionProps> = ({
  companyLabel,
  branchLabel,
  displayName,
  isHqView,
  statTiles,
  onlineUsers = [],
  myPresenceId = '',
  myUserCode = '',
  loading,
}) => {
  const [brandColor, setBrandColor] = React.useState('#f97316');
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null);
  const [browserTitle, setBrowserTitle] = React.useState(companyLabel);

  React.useEffect(() => {
    const savedColor = getSafeStorageItem('primaryColor');
    const savedLogo = getSafeStorageItem('logoUrl');
    const savedTitle = getSafeStorageItem('browserTitle');

    if (savedColor) setBrandColor(savedColor);
    if (savedLogo) setLogoUrl(savedLogo);
    if (savedTitle) setBrowserTitle(savedTitle);
    else setBrowserTitle(companyLabel);
  }, [companyLabel]);

  const statValue = (value: number | null | undefined) => {
    if (loading) return '…';
    if (value === null || value === undefined) return '—';
    return String(value);
  };

  return (
    <section id="hero" className="w-[calc(100vw-72px)] relative left-1/2 -translate-x-1/2 pt-16 pb-20 md:pt-24 md:pb-28 bg-gradient-to-b from-zinc-50 via-white to-white overflow-hidden">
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

      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]">
        <div
          className="absolute h-[1.5px] w-[180px] blur-[0.5px] animate-[grid-run-h_14s_infinite_linear]"
          style={{ top: '8rem', background: `linear-gradient(to right, transparent, ${brandColor}, transparent)`, animationDelay: '3s' }}
        />
        <div
          className="absolute w-[1.5px] h-[180px] blur-[0.5px] animate-[grid-run-v_15s_infinite_linear]"
          style={{ left: '12rem', background: `linear-gradient(to bottom, transparent, ${brandColor}, transparent)`, animationDelay: '5s' }}
        />
      </div>

      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start">
            <div className="w-fit scale-100 sm:scale-110 lg:scale-[1.15] lg:ml-2 origin-center lg:origin-left transition-transform duration-500">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200">
                  <MapPin className="w-3 h-3" />
                  {isHqView ? `มุมมอง ${branchLabel}` : branchLabel}
                </span>
              </div>

              <PageTitle className="flex flex-col items-center lg:items-start text-zinc-900">
                <span className="text-lg sm:text-xl font-medium tracking-wide text-zinc-600 mb-1 z-10 w-full lg:w-auto text-left">
                  สวัสดี, {displayName}
                </span>
                <span
                  className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[0.95] text-transparent bg-clip-text transition-all duration-500"
                  style={{ backgroundImage: `linear-gradient(to right, #18181b, #3f3f46, ${brandColor})` }}
                >
                  {browserTitle}
                </span>
                <span className="text-sm sm:text-base text-zinc-400 font-normal mt-3 max-w-md">
                  ยินดีต้อนรับกลับ — เราเตรียมงานและเมนูที่เหมาะกับคุณไว้ให้แล้ว เริ่มต้นได้เลยเมื่อพร้อม
                </span>
              </PageTitle>

              <div
                className={`grid gap-4 pt-8 mt-6 border-t border-zinc-200/80 w-full ${
                  statTiles.length <= 2
                    ? 'grid-cols-2'
                    : statTiles.length === 3
                      ? 'grid-cols-3'
                      : 'grid-cols-2 sm:grid-cols-4'
                }`}
              >
                {statTiles.map((tile) => (
                  <div
                    key={tile.key}
                    className="flex flex-col items-center sm:items-start text-center sm:text-left"
                  >
                    {tile.online ? (
                      <div className="flex flex-col items-center sm:items-start gap-2 mb-1 w-full">
                        <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap">
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                            <p className="text-2xl sm:text-3xl font-extrabold text-zinc-900">
                              {statValue(tile.value)}
                            </p>
                          </div>
                          {onlineUsers.length > 0 && (
                            <HeroOnlinePresence
                              users={onlineUsers}
                              myId={myPresenceId}
                              myCode={myUserCode}
                              myDisplayName={displayName}
                              brandColor={brandColor}
                            />
                          )}
                        </div>
                      </div>
                    ) : (                      <p
                        className={`text-2xl sm:text-3xl font-extrabold mb-1 transition-colors duration-500 ${
                          tile.accent ? '' : 'text-zinc-900'
                        }`}
                        style={tile.accent ? { color: brandColor } : undefined}
                      >
                        {statValue(tile.value)}
                      </p>
                    )}
                    <p className="text-xs text-zinc-500">{tile.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[260px]">
            <div className="relative z-10 flex flex-col items-center justify-center p-6 transition-all duration-500 select-none origin-center scale-100 sm:scale-110 lg:scale-[1.2] hover:scale-105">
              {logoUrl ? (
                <img src={logoUrl} alt="Brand Logo" className="w-full max-w-[300px] object-contain max-h-[150px]" />
              ) : (
                <div
                  className="w-40 h-40 rounded-[2rem] flex items-center justify-center font-black text-white text-7xl transition-all duration-500"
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
