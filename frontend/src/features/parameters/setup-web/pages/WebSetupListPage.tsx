import { useState } from 'react';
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
} from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components';
import SetupPageHeader from '@/features/parameters/shared/components/SetupPageHeader';
import { Alert } from '@/utils/sweetalert';

// ─── Mock data — swap with API hook when ready ────────────────────────────────
interface CompanyTheme {
  id: number;
  company_name: string;
  browser_title: string;
  primary_color: string;
  text_color: string;
  font_family: string;
  logo_url: string;
  is_active: boolean;
}

const MOCK_COMPANIES: CompanyTheme[] = [
  {
    id: 1,
    company_name: 'บริษัท แกรนด์ซันไชน์ จำกัด',
    browser_title: 'Sunshine ERP',
    primary_color: '#f97316',
    text_color: '#ffffff',
    font_family: 'Prompt',
    logo_url: '/assets/logo/logo-ukh.png',
    is_active: true,
  },
  {
    id: 2,
    company_name: 'บริษัท ซันไชน์ มอเตอร์ จำกัด',
    browser_title: 'Sunshine Motor ERP',
    primary_color: '#2563eb',
    text_color: '#ffffff',
    font_family: 'Sarabun',
    logo_url: '',
    is_active: true,
  },
  {
    id: 3,
    company_name: 'บริษัท ซันไชน์ ลีสซิ่ง จำกัด',
    browser_title: 'Sunshine Leasing',
    primary_color: '#16a34a',
    text_color: '#ffffff',
    font_family: 'Kanit',
    logo_url: '',
    is_active: false,
  },
];

// ─── Small color swatch preview ───────────────────────────────────────────────
const ColorSwatch = ({ color, label }: { color: string; label: string }) => (
  <div className="flex items-center gap-1.5">
    <span
      className="inline-block w-5 h-5 rounded-md border border-slate-200 shadow-sm shrink-0"
      style={{ backgroundColor: color }}
    />
    <span className="text-[11px] text-slate-500 font-mono uppercase">{color}</span>
    <span className="text-[10px] text-slate-400">({label})</span>
  </div>
);

const WebSetupListPage = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<CompanyTheme[]>(MOCK_COMPANIES);
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = companies.filter(
    (c) =>
      c.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.browser_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (id: number) => {
    navigate(`/parameters/setup-web/theme?id=${id}`);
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
          subtitle="รายการการตั้งค่าธีมสี โลโก้ และรูปแบบตัวอักษรของแต่ละบริษัทในระบบ Sunshine ERP"
          icon={TbPalette}
        />
      </div>

      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 pb-10 space-y-5">

        {/* Toolbar: search + add */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <TbSearch
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="ค้นหาชื่อบริษัท..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 bg-white transition-all"
            />
          </div>

          {/* Add button */}
          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-semibold shadow-sm active:scale-95 transition-all whitespace-nowrap"
          >
            <TbPlus size={18} />
            เพิ่มการตั้งค่าบริษัท
          </button>
        </div>

        {/* Summary badge */}
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <TbBuildingSkyscraper size={18} className="text-slate-400" />
          <span>
            พบ{' '}
            <strong className="text-slate-700">{filtered.length}</strong>{' '}
            รายการ
            {filtered.length !== companies.length && (
              <span className="text-slate-400"> (จากทั้งหมด {companies.length} รายการ)</span>
            )}
          </span>
        </div>

        {/* Company cards grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
            <TbBuilding size={48} className="opacity-30" />
            <BodyText as="p" className="text-sm">ไม่พบข้อมูลที่ค้นหา</BodyText>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((company) => (
              <div
                key={company.id}
                className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-200 overflow-hidden flex flex-col"
              >
                {/* Color banner */}
                <div
                  className="h-2 w-full"
                  style={{ backgroundColor: company.primary_color }}
                />

                {/* Card body */}
                <div className="p-5 flex flex-col gap-4 flex-1">
                  {/* Company name + status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Logo / Initial avatar */}
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 shadow-sm"
                        style={{
                          backgroundColor: company.primary_color,
                          color: company.text_color,
                        }}
                      >
                        {company.logo_url ? (
                          <img
                            src={company.logo_url}
                            alt="logo"
                            className="w-full h-full object-contain rounded-xl"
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
                          className="text-sm font-semibold text-slate-800 leading-tight truncate"
                        >
                          {company.company_name}
                        </SectionTitle>
                        <div className="flex items-center gap-1 mt-0.5">
                          <TbWorld size={11} className="text-slate-400 shrink-0" />
                          <span className="text-[11px] text-slate-400 truncate">
                            {company.browser_title}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Active badge */}
                    <span
                      className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        company.is_active
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}
                    >
                      {company.is_active ? 'ใช้งาน' : 'ปิดใช้งาน'}
                    </span>
                  </div>

                  {/* Color swatches */}
                  <div className="space-y-1.5 bg-slate-50 rounded-xl px-4 py-3 border border-slate-100">
                    <ColorSwatch color={company.primary_color} label="สีหลัก" />
                    <div className="flex items-center gap-1.5">
                      <TbPalette size={14} className="text-slate-400 shrink-0" />
                      <span className="text-[11px] text-slate-500">
                        ฟอนต์: <strong className="text-slate-700">{company.font_family}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card footer actions */}
                <div className="border-t border-slate-100 px-5 py-3 flex items-center justify-between bg-slate-50/50">
                  <span className="text-[10px] text-slate-400"># {String(company.id).padStart(3, '0')}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(company.id)}
                      title="แก้ไข"
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold transition-colors shadow-sm active:scale-95"
                    >
                      <TbEdit size={14} />
                      แก้ไข
                      <TbChevronRight size={13} className="opacity-70" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* "Add new" ghost card */}
            <button
              type="button"
              onClick={handleAdd}
              className="group border-2 border-dashed border-slate-200 rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-primary-300 hover:text-primary-500 hover:bg-primary-50/30 transition-all min-h-[200px]"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-primary-100 flex items-center justify-center transition-colors">
                <TbPlus size={24} />
              </div>
              <span className="text-sm font-medium">เพิ่มบริษัทใหม่</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebSetupListPage;
