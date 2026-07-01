import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, LayoutGrid, Plus, Settings2 } from 'lucide-react';
import type { AccessibleMenuEntry } from '../hooks/useDashboardAccess';
import AccessibleMenuModal from './AccessibleMenuModal';
import MenuCardSymbol from './MenuCardSymbol';
import ModuleRotator from './ModuleRotator';

const FAVORITES_PREVIEW = 6;

type Props = {
  menuCount: number;
  allEntries: AccessibleMenuEntry[];
  brandColor: string;
  favorites: AccessibleMenuEntry[];
  favoritePaths: string[];
  maxFavorites: number;
  onSaveFavorites: (paths: string[]) => void;
};

function ViewAllButton({ onClick, brandColor }: { onClick: () => void; brandColor: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 text-xs font-medium transition-colors hover:opacity-80"
      style={{ color: brandColor }}
    >
      ดูทั้งหมด
      <ChevronRight className="w-3.5 h-3.5" />
    </button>
  );
}

export default function DashboardMyModules({
  menuCount,
  allEntries,
  brandColor,
  favorites,
  favoritePaths,
  maxFavorites,
  onSaveFavorites,
}: Props) {
  const [listOpen, setListOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [favoritesListOpen, setFavoritesListOpen] = useState(false);

  const previewFavorites = favorites.slice(0, FAVORITES_PREVIEW);
  const hasMoreFavorites = favorites.length > FAVORITES_PREVIEW;

  return (
    <>
      <section className="w-full">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-zinc-600 mb-2">เมนูของคุณ</p>
            <h3 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">งานที่คุณเข้าถึงได้</h3>
          </div>
          <button
            type="button"
            onClick={() => setListOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold w-fit hover:shadow-sm transition-all cursor-pointer"
            style={{ borderColor: `${brandColor}33`, color: brandColor, backgroundColor: `${brandColor}0d` }}
          >
            <LayoutGrid className="w-4 h-4" />
            {menuCount} รายการ
          </button>
        </div>

        {allEntries.length > 0 && (
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-zinc-700">เปิดงานที่ใช้บ่อย</p>
              <div className="flex items-center gap-3">
                {favorites.length > 0 && (
                  <ViewAllButton onClick={() => setFavoritesListOpen(true)} brandColor={brandColor} />
                )}
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300 transition-colors"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  จัดการ
                </button>
              </div>
            </div>

            {favorites.length === 0 ? (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full flex items-center justify-center gap-3 p-5 rounded-xl border border-dashed border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50/50 transition-all text-zinc-500"
              >
                <span
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${brandColor}14`, color: brandColor }}
                >
                  <Plus className="w-5 h-5" />
                </span>
                <span className="text-sm font-medium text-left">
                  เลือกงานที่ใช้บ่อยจาก {allEntries.length} รายการ
                </span>
              </button>
            ) : (
              <>
                <div
                  className={`grid gap-3 ${
                    previewFavorites.length >= 6
                      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
                      : previewFavorites.length >= 4
                        ? 'grid-cols-2 sm:grid-cols-4'
                        : 'grid-cols-2 sm:grid-cols-3'
                  }`}
                >
                  {previewFavorites.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className="group relative overflow-hidden flex flex-col gap-2.5 p-3.5 h-full min-h-[120px] rounded-xl border border-zinc-100 bg-zinc-50/50 hover:bg-white hover:border-zinc-200 hover:shadow-sm transition-all"
                      >
                        <MenuCardSymbol
                          name={item.name}
                          path={item.path}
                          rootName={item.rootName}
                          brandColor={brandColor}
                        />
                        <p className="relative z-[1] min-w-0 flex-1 text-sm font-semibold text-zinc-800 line-clamp-3 leading-snug">
                          {item.name}
                        </p>
                        <ArrowUpRight className="relative z-[1] w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-500 ml-auto shrink-0" />
                      </Link>
                  ))}
                </div>
                {hasMoreFavorites && (
                  <p className="text-xs text-zinc-400 mt-2">
                    แสดง {FAVORITES_PREVIEW} จาก {favorites.length} รายการ
                  </p>
                )}
              </>
            )}
          </div>
        )}

        {allEntries.length === 0 ? (
          <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-8 text-center">
            <p className="text-sm text-zinc-600 font-medium">ยังไม่มีเมนูที่กำหนดสิทธิ์ให้คุณ</p>
            <p className="text-xs text-zinc-400 mt-1">ติดต่อผู้ดูแลระบบเพื่อขอสิทธิ์การใช้งาน</p>
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-zinc-700">เมนูแนะนำ</p>
              <ViewAllButton onClick={() => setListOpen(true)} brandColor={brandColor} />
            </div>
            <ModuleRotator entries={allEntries} brandColor={brandColor} />
          </div>
        )}
      </section>

      <AccessibleMenuModal
        isOpen={listOpen}
        onClose={() => setListOpen(false)}
        entries={allEntries}
        brandColor={brandColor}
        mode="browse"
      />

      <AccessibleMenuModal
        isOpen={favoritesListOpen}
        onClose={() => setFavoritesListOpen(false)}
        entries={favorites}
        brandColor={brandColor}
        mode="browse"
        title="เปิดงานที่ใช้บ่อย"
        subtitle={`${favorites.length} รายการที่คุณบันทึกไว้`}
      />

      <AccessibleMenuModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        entries={allEntries}
        brandColor={brandColor}
        mode="pick"
        selectedPaths={favoritePaths}
        maxSelection={maxFavorites}
        onSaveSelection={onSaveFavorites}
      />
    </>
  );
}
