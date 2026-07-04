import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getSafeStorageItem } from '@/utils/ui/theme';
import HeroSection from './HeroSection';
import DashboardMyModules from './DashboardMyModules';
import DashboardReveal from './DashboardReveal';
import { useDashboardData } from '../hooks/useDashboardData';
import { useDashboardFavorites } from '../hooks/useDashboardFavorites';
import { useDashboardEntrance } from '../hooks/useDashboardEntrance';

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
  const {
    loading,
    companyLabel,
    branchLabel,
    displayName,
    isHqView,
    heroStatTiles,
    onlineUsers,
    myPresenceId,
    myUserCode,
    moduleGroups,
    accessibleMenuEntries,
    accessibleMenuCount,
  } = useDashboardData();

  const { favoriteEntries, favoritePaths, setFavorites, maxFavorites } =
    useDashboardFavorites(accessibleMenuEntries);

  const { shouldAnimate, revealed } = useDashboardEntrance();

  useEffect(() => {
    const saved = getSafeStorageItem('primaryColor');
    if (saved) setBrandColor(saved);
  }, []);

  return (
    <div className="bg-white min-h-screen" style={{ '--brand-color': brandColor } as React.CSSProperties}>
      <DashboardReveal revealed={revealed} shouldAnimate={shouldAnimate} delayMs={0}>
        <HeroSection
          companyLabel={companyLabel}
          branchLabel={branchLabel}
          displayName={displayName}
          isHqView={isHqView}
          loading={loading}
          statTiles={heroStatTiles}
          onlineUsers={onlineUsers}
          myPresenceId={myPresenceId}
          myUserCode={myUserCode}
        />
      </DashboardReveal>

      <section className="w-[calc(100vw-72px)] relative left-1/2 -translate-x-1/2 pb-16">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 space-y-16">
          <DashboardReveal revealed={revealed} shouldAnimate={shouldAnimate} delayMs={150}>
            <DashboardMyModules
              menuCount={accessibleMenuCount}
              allEntries={accessibleMenuEntries}
              brandColor={brandColor}
              favorites={favoriteEntries}
              favoritePaths={favoritePaths}
              maxFavorites={maxFavorites}
              onSaveFavorites={setFavorites}
            />
          </DashboardReveal>

        </div>
      </section>

      {moduleGroups.length > 0 && (
        <DashboardReveal revealed={revealed} shouldAnimate={shouldAnimate} delayMs={180}>
          <section className="w-[calc(100vw-72px)] relative left-1/2 -translate-x-1/2 pt-4 pb-24 border-t border-zinc-100">
          <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
            <div className="mb-16 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-zinc-600 mb-3">เพิ่มเติม</p>
                <h3 className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight leading-tight">
                  ทางลัดตาม<br className="sm:hidden" />กลุ่มงาน
                </h3>
              </div>
              <p className="text-sm text-zinc-400 max-w-xs sm:text-right">
                แสดงเฉพาะกลุ่มที่คุณมีสิทธิ์เข้าถึง
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-100 border border-zinc-100 rounded-2xl overflow-hidden">
              {moduleGroups.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.group} className="bg-white p-7 flex flex-col gap-5 transition-colors group relative overflow-hidden">
                    <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-zinc-200 group-hover:w-full transition-all duration-500 ease-out group-hover:bg-[var(--brand-color)]" />
                    <Link to={feat.primaryPath} className="flex items-center justify-between gap-2 hover:opacity-80 transition-opacity">
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className="w-4 h-4 text-zinc-300 group-hover:text-[var(--brand-color)] transition-colors shrink-0" />
                        <span className="text-sm font-semibold text-zinc-700 truncate">{feat.group}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-300 shrink-0" />
                    </Link>
                    <ul className="flex flex-col gap-2">
                      {feat.items.map((item) => (
                        <li key={item.label}>
                          {item.path ? (
                            <Link
                              to={item.path}
                              className="flex items-center gap-2.5 text-[12px] text-zinc-400 font-normal hover:text-zinc-700 transition-colors"
                            >
                              <span className="w-[3px] h-[3px] rounded-full bg-zinc-200 flex-shrink-0 group-hover:bg-[var(--brand-color)] transition-colors" />
                              {item.label}
                            </Link>
                          ) : (
                            <span className="flex items-center gap-2.5 text-[12px] text-zinc-400 font-normal">
                              <span className="w-[3px] h-[3px] rounded-full bg-zinc-200 flex-shrink-0" />
                              {item.label}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
          </section>
        </DashboardReveal>
      )}

      <DashboardReveal revealed={revealed} shouldAnimate={shouldAnimate} delayMs={450}>
        <section className="w-[calc(100vw-72px)] relative left-1/2 -translate-x-1/2 pt-16 pb-6 border-t border-zinc-100 overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 mb-10">
          <div className="text-center">
            <p className="text-xs font-medium text-zinc-600 mb-3">เทคโนโลยี</p>
            <h3 className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight leading-tight">
              Tech Stack
            </h3>
          </div>
        </div>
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
      </DashboardReveal>
    </div>
  );
};

export default Dashboard;
