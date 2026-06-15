import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TbPalette,
  TbPlus,
  TbSearch,
  TbBuilding,
  TbEdit,
  TbWorld,
  TbChevronRight,
  TbBuildingSkyscraper,
  TbLayoutGrid,
  TbList,
  TbSettings,
  TbInfoCircle,
  TbTrash,
} from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components';
import SetupPageHeader from '@/features/parameters/shared/components/SetupPageHeader';
import { useWebSetting } from '@/regionAPI/wbst/web_setting/hook';
import type { WebSettingRecord } from '@/regionAPI/wbst/web_setting/types';
import { Alert } from '@/utils/sweetalert';

interface CompanyTheme {
  id: number;
  company_name: string;
  browser_title: string;
  primary_color: string;
  font_family: string;
  logo_url: string;
  is_active: boolean;
}

// Helper to resolve company settings using database fields with a local cache fallback
const resolveCompanySettings = (s: WebSettingRecord): CompanyTheme => {
  /*
   * =========================================================================
   * NOTE สำหรับขึ้น Production:
   * เมื่อ Backend เพิ่มคอลัมน์ใหม่แล้ว:
   * 1. ให้นำ logic การดึงค่าจาก localStorage (cacheKey) ออกทั้งหมด
   * 2. ดึงค่าจาก Object `s` (WebSettingRecord) ได้โดยตรง เช่น:
   *    const font_family = s.web_setting_font_family || 'Prompt';
   * =========================================================================
   */
  // Read local cache fallback for fields not yet stored in backend
  const cacheKey = `web_setting_local_cache_${s.id}`;
  let cached: any = {};
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) cached = JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse local cache:', e);
  }

  // Priority: 1. Direct Backend Column (when implemented) 2. Local Cache 3. Default
  const browser_title = s.web_setting_code || cached.browser_title || 'Sunshine ERP';
  const font_family = (s as any).web_setting_font_family || cached.font_family || 'Kanit';

  return {
    id: s.id,
    company_name: s.web_setting_name,
    browser_title,
    primary_color: s.web_setting_color || '#f97316',
    font_family,
    logo_url: s.web_setting_logo || '',
    is_active: true,
  };
};

const WebSetupListPage = () => {
  const navigate = useNavigate();
  const { data: webSettings, loading, error, deleteSetting, refetch } = useWebSetting();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // สคริปต์เคลียร์ ID 969 และ 145 จาก Local Storage อัตโนมัติเมื่อเปิดหน้านี้ขึ้นมา
  useEffect(() => {
    try {
      const listRaw = localStorage.getItem('mock_web_settings_list');
      if (listRaw) {
        const list = JSON.parse(listRaw);
        // กรองเอา ID 969 และ 145 ออกตามคำสั่ง
        const filtered = list.filter((item: any) => item.id !== 969 && item.id !== 145);
        localStorage.setItem('mock_web_settings_list', JSON.stringify(filtered));
      }
      // เคลียร์แคชรายละเอียดและรูป Login
      localStorage.removeItem('web_setting_local_cache_969');
      localStorage.removeItem('web_setting_local_cache_145');
      localStorage.removeItem('login_image_969');
      localStorage.removeItem('login_image_145');
      
      // สั่งให้ hook โหลดข้อมูลใหม่หลังจากเคลียร์แล้ว
      refetch();
    } catch (e) {
      console.error('Failed to auto-clean mock IDs:', e);
    }
  }, [refetch]);

  // Map backend records to CompanyTheme
  const companies = useMemo(() => {
    if (!webSettings) return [];
    return webSettings.map(resolveCompanySettings);
  }, [webSettings]);

  // Filter based on search term
  const filtered = useMemo(() => {
    return companies.filter(
      (c) =>
        c.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.browser_title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [companies, searchTerm]);

  const handleEdit = (id: number) => {
    navigate(`/parameters/setup-web/theme?id=${id}`);
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation(); // ป้องกันการคลิกการ์ดแล้วพาไปหน้าแก้ไข
    
    const confirmed = await Alert.confirm(
      'ยืนยันการลบ',
      'คุณแน่ใจหรือไม่ที่จะลบการตั้งค่าแบรนดิ้งของบริษัทนี้? ข้อมูลจำลองในเครื่องจะถูกลบออกด้วย'
    );
    
    if (confirmed) {
      try {
        const success = await deleteSetting(id);
        if (success) {
          Alert.success('ลบสำเร็จ', 'ระบบได้ทำการลบการตั้งค่าแบรนดิ้งเรียบร้อยแล้ว');
        } else {
          Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้ในขณะนี้');
        }
      } catch (err) {
        console.error(err);
        Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
      }
    }
  };

  const handleAdd = () => {
    navigate('/parameters/setup-web/theme');
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 py-4">
        <SetupPageHeader
          title="จัดการเว็บและแบรนดิ้ง"
          subtitle="ตั้งค่าดีไซน์ โลโก้ และรูปแบบตัวอักษรของระบบ Sunshine ERP ของแต่ละบริษัทในเครือ"
          icon={TbPalette}
        />
      </div>

      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 pb-10 space-y-5">
        
        {/* Toolbar: search + view toggle + add button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
          {/* Search */}
          <div className="relative flex-1 sm:max-w-xs">
            <TbSearch
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="ค้นหาชื่อบริษัท..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 bg-white transition-all h-[38px]"
            />
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {/* View Mode Toggle */}
            <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="แสดงแบบการ์ด"
              >
                <TbLayoutGrid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'list'
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="แสดงแบบตาราง"
              >
                <TbList size={16} />
              </button>
            </div>

            {/* Add button */}
            <button
              type="button"
              onClick={handleAdd}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-xs font-semibold shadow-sm active:scale-95 transition-all whitespace-nowrap h-[38px]"
            >
              <TbPlus size={16} />
              เพิ่มบริษัท
            </button>
          </div>
        </div>

        {/* Loading / Error / Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            <BodyText as="p" className="text-xs">กำลังโหลดข้อมูลตั้งค่า...</BodyText>
          </div>
        ) : error && companies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-rose-500 gap-3 bg-rose-50/50 border border-rose-100 rounded-2xl">
            <TbInfoCircle size={40} className="opacity-80" />
            <BodyText as="p" className="text-xs font-semibold">{error}</BodyText>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3 bg-white border border-slate-100 rounded-2xl">
            <TbBuilding size={48} className="opacity-30" />
            <BodyText as="p" className="text-xs">ไม่พบข้อมูลที่ค้นหา</BodyText>
          </div>
        ) : viewMode === 'grid' ? (
          /* Sleek and Compact Grid Layout */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((company) => (
              <div
                key={company.id}
                style={{ '--theme-glow': `${company.primary_color}15` } as React.CSSProperties}
                className="group bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 hover:shadow-[0_8px_30px_var(--theme-glow)] transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div className="p-4 space-y-3">
                  {/* Top line: Logo/Avatar + Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Compact Avatar/Logo */}
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-black shrink-0 border border-slate-100/50 shadow-sm bg-white"
                        style={{
                          backgroundColor: company.logo_url ? '#ffffff' : company.primary_color,
                          color: company.logo_url ? 'inherit' : '#ffffff',
                        }}
                      >
                        {company.logo_url ? (
                          <img
                            src={company.logo_url}
                            alt="logo"
                            className="w-full h-full object-contain rounded-lg p-0.5"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          company.company_name.charAt(0)
                        )}
                      </div>
                      
                      <div className="min-w-0">
                        <SectionTitle
                          as="h4"
                          className="text-xs font-semibold text-slate-800 leading-snug truncate"
                          title={company.company_name}
                        >
                          {company.company_name}
                        </SectionTitle>
                        <div className="flex items-center gap-1 mt-0.5">
                          <TbWorld size={10} className="text-slate-400 shrink-0" />
                          <span className="text-[10px] text-slate-400 truncate" title={company.browser_title}>
                            {company.browser_title}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Colors & Fonts Quick Info */}
                  <div className="bg-slate-50 rounded-lg p-2.5 space-y-2 border border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-medium">สีหลักแบรนด์:</span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-slate-200 shadow-sm shrink-0"
                          style={{ backgroundColor: company.primary_color }}
                        />
                        <span className="text-[10px] text-slate-600 font-mono uppercase font-bold">{company.primary_color}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-medium">รูปแบบฟอนต์:</span>
                      <span className="text-[10px] text-slate-700 font-semibold bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        {company.font_family}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer action button */}
                <div className="border-t border-slate-100/80 px-4 py-2.5 flex items-center justify-between bg-slate-50/50">
                  <span className="text-[9px] text-slate-400 font-mono">ID: {String(company.id).padStart(3, '0')}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleDelete(company.id, e)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors"
                      title="ลบการตั้งค่า"
                    >
                      <TbTrash size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(company.id)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 text-[11px] font-semibold transition-colors active:scale-95"
                    >
                      <TbEdit size={12} className="text-slate-400" />
                      ตั้งค่า
                      <TbChevronRight size={11} className="opacity-70" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Compact Ghost Card */}
            <button
              type="button"
              onClick={handleAdd}
              className="border-2 border-dashed border-slate-200 hover:border-primary-400 hover:bg-primary-50/20 rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-primary-500 transition-all cursor-pointer min-h-[145px]"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary-500">
                <TbPlus size={18} />
              </div>
              <span className="text-xs font-semibold">เพิ่มบริษัทใหม่</span>
            </button>
          </div>
        ) : (
          /* Premium List / Table View */
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <th className="px-6 py-3.5 w-16 text-center">ID</th>
                    <th className="px-6 py-3.5 text-left">บริษัท / องค์กร</th>
                    <th className="px-6 py-3.5 text-left">Browser Title</th>
                    <th className="px-6 py-3.5 text-center">สีหลักธีม</th>
                    <th className="px-6 py-3.5 text-center">ฟอนต์</th>
                    <th className="px-6 py-3.5 text-center w-24">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                  {filtered.map((company) => (
                    <tr key={company.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-3 text-center font-mono text-slate-400">
                        {String(company.id).padStart(3, '0')}
                      </td>
                      <td className="px-6 py-3 text-left">
                        <div className="flex items-center gap-2.5">
                          {/* Logo avatar */}
                          <div
                            className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-black shrink-0 border border-slate-100 shadow-sm bg-white"
                            style={{
                              backgroundColor: company.logo_url ? '#ffffff' : company.primary_color,
                              color: company.logo_url ? 'inherit' : '#ffffff',
                            }}
                          >
                            {company.logo_url ? (
                              <img
                                src={company.logo_url}
                                alt="logo"
                                className="w-full h-full object-contain rounded-md p-0.5"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              company.company_name.charAt(0)
                            )}
                          </div>
                          <span className="font-semibold text-slate-800">{company.company_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-left text-slate-500 font-medium">
                        {company.browser_title}
                      </td>
                      <td className="px-6 py-3 text-center">
                        <div className="inline-flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-slate-200/50">
                          <span
                            className="w-3 h-3 rounded-full border border-slate-200 shadow-sm shrink-0"
                            style={{ backgroundColor: company.primary_color }}
                          />
                          <span className="font-mono font-bold uppercase text-[10px] text-slate-700">{company.primary_color}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-center font-semibold text-slate-700">
                        {company.font_family}
                      </td>
                      <td className="px-6 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleDelete(company.id, e)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all"
                            title="ลบการตั้งค่า"
                          >
                            <TbTrash size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEdit(company.id)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 hover:text-primary-600 transition-all"
                            title="แก้ไขการตั้งค่า"
                          >
                            <TbEdit size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebSetupListPage;
