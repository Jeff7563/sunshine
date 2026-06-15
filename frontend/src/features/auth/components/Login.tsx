import { PageTitle } from '@/components';
import { useState, useEffect, useRef, type FormEvent, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useWebSetting } from '../../../regionAPI/wbst/web_setting/hook';
import { FaEye, FaEyeSlash, FaSpinner, FaChevronDown, FaMagnifyingGlass } from 'react-icons/fa6';
import { useOnClickOutside } from 'usehooks-ts';
import { toast } from 'sonner';
import loginCover from '../../../assets/logo/image.jpg';
import defaultLogo from '../../../assets/logo/logoukhblack2.png';
import { applyTheme, applyFonts, applyFavicon, applyBrowserTitle } from '../../../utils';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | ''>('');
  
  // สถานะสำหรับ Searchable Dropdown
  const [isCompanyOpen, setIsCompanyOpen] = useState(false);
  const [searchCompany, setSearchCompany] = useState('');
  const companyDropdownRef = useRef<HTMLDivElement>(null);
  
  useOnClickOutside(companyDropdownRef, () => setIsCompanyOpen(false));

  const { login } = useAuth();
  const navigate = useNavigate();
  const { data: companies, loading: loadingCompanies } = useWebSetting();

  // กรองบริษัทตามคำค้นหา
  const filteredCompanies = useMemo(() => {
    if (!searchCompany.trim()) return companies;
    return companies.filter(c => 
      c.web_setting_name.toLowerCase().includes(searchCompany.toLowerCase())
    );
  }, [companies, searchCompany]);

  // เซ็ต Theme ตามบริษัทที่เลือก
  const selectedCompany = companies.find(c => c.id === selectedCompanyId);
  
  // โหลดรูปหน้า Login ตามบริษัทที่เลือก
  const loginBg = useMemo(() => {
    /*
     * =========================================================================
     * NOTE สำหรับขึ้น Production:
     * เมื่อ Backend เพิ่มคอลัมน์ `web_setting_login_image` แล้ว:
     * 1. ให้นำการอ่านค่าจาก localStorage ด้านล่างออก
     * 2. เปลี่ยนมาดึงตรงจากตัวแปร `selectedCompany` เช่น:
     *    if (selectedCompany && (selectedCompany as any).web_setting_login_image) {
     *       return (selectedCompany as any).web_setting_login_image;
     *    }
     * =========================================================================
     */
    if (selectedCompanyId) {
      const cached = localStorage.getItem(`login_image_${selectedCompanyId}`);
      if (cached) return cached;
    }
    return loginCover;
  }, [selectedCompanyId, selectedCompany]);

  useEffect(() => {
    if (selectedCompany) {
      let browser_title = 'Sunshine ERP';
      let font_family = 'Kanit';
      let font_size = '14px';
      let font_weight = 'font-normal';
      
      /*
       * =========================================================================
       * NOTE สำหรับขึ้น Production:
       * เมื่อ Backend เพิ่มคอลัมน์ใหม่แล้ว:
       * 1. ให้นำ logic parsing JSON ใน `web_setting_code` ด้านล่างออก
       * 2. เปลี่ยนมาดึงตรงจาก API properties เช่น:
       *    browser_title = selectedCompany.web_setting_code || 'Sunshine ERP'; // (หรือฟิลด์ title ใหม่ถ้ามี)
       *    font_family = (selectedCompany as any).web_setting_font_family || 'Prompt';
       *    font_size = (selectedCompany as any).web_setting_font_size || '14px';
       *    font_weight = (selectedCompany as any).web_setting_font_weight || 'font-normal';
       * =========================================================================
       */
      if (selectedCompany.web_setting_code?.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(selectedCompany.web_setting_code);
          browser_title = parsed.browser_title || browser_title;
          font_family = parsed.font_family || font_family;
          font_size = parsed.font_size || font_size;
          font_weight = parsed.font_weight || font_weight;
        } catch (e) {
          console.error(e);
        }
      } else {
        browser_title = selectedCompany.web_setting_code || selectedCompany.web_setting_name;
      }

      applyTheme(selectedCompany.web_setting_color);
      applyFonts({ family: font_family, size: font_size, weight: font_weight });
      applyFavicon(selectedCompany.web_setting_favicon);
      applyBrowserTitle(browser_title);
    } else {
      applyTheme(null);
      applyFonts(null);
      applyFavicon(null);
      applyBrowserTitle('Sunshine ERP');
    }
  }, [selectedCompany]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (selectedCompanyId === '') {
      toast.error('เข้าสู่ระบบไม่สำเร็จ', {
        description: 'กรุณาเลือกบริษัท / สาขาก่อนเข้าสู่ระบบ',
      });
      return;
    }

    setLoading(true);

    try {
      const result = await login({ 
        username, 
        password,
        web_setting_id: selectedCompanyId !== '' ? selectedCompanyId : undefined
      });
      if (result.success) {
        if (selectedCompany) {
          let browser_title = 'Sunshine ERP';
          let font_family = 'Kanit';
          let font_size = '14px';
          let font_weight = 'font-normal';
          let copyright_text = 'Copyright \u00a9 2026 Sunshine ERP. All rights reserved.';

          /*
           * =========================================================================
           * NOTE สำหรับขึ้น Production:
           * เมื่อ Backend เพิ่มคอลัมน์ใหม่แล้ว:
           * 1. ให้นำ logic parsing JSON ใน `web_setting_code` ด้านล่างออก
           * 2. เปลี่ยนมาดึงตรงจาก API properties เช่น:
           *    browser_title = selectedCompany.web_setting_code || 'Sunshine ERP';
           *    font_family = (selectedCompany as any).web_setting_font_family || 'Prompt';
           *    font_size = (selectedCompany as any).web_setting_font_size || '14px';
           *    font_weight = (selectedCompany as any).web_setting_font_weight || 'font-normal';
           *    copyright_text = (selectedCompany as any).web_setting_copyright || '...';
           * =========================================================================
           */
          if (selectedCompany.web_setting_code?.trim().startsWith('{')) {
            try {
              const parsed = JSON.parse(selectedCompany.web_setting_code);
              browser_title = parsed.browser_title || browser_title;
              font_family = parsed.font_family || font_family;
              font_size = parsed.font_size || font_size;
              font_weight = parsed.font_weight || font_weight;
              copyright_text = parsed.copyright_text || copyright_text;
            } catch (e) {
              console.error(e);
            }
          } else {
            browser_title = selectedCompany.web_setting_code || selectedCompany.web_setting_name;
          }

          localStorage.setItem('primaryColor', selectedCompany.web_setting_color);
          localStorage.setItem('fontFamily', font_family);
          localStorage.setItem('fontSize', font_size);
          localStorage.setItem('fontWeight', font_weight);
          localStorage.setItem('logoUrl', selectedCompany.web_setting_logo || '');
          localStorage.setItem('faviconUrl', selectedCompany.web_setting_favicon || '');
          localStorage.setItem('browserTitle', browser_title);
          localStorage.setItem('copyrightText', copyright_text);
        } else {
          localStorage.removeItem('primaryColor');
          localStorage.removeItem('fontFamily');
          localStorage.removeItem('fontSize');
          localStorage.removeItem('fontWeight');
          localStorage.removeItem('logoUrl');
          localStorage.removeItem('faviconUrl');
          localStorage.removeItem('browserTitle');
          localStorage.removeItem('copyrightText');
        }

        toast.success('เข้าสู่ระบบสำเร็จ', {
          description: 'ยินดีต้อนรับเข้าใช้งานระบบ',
        });
        navigate('/dashboard');
      } else {
        toast.error('เข้าสู่ระบบไม่สำเร็จ', {
          description: result.error || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
        });
      }
    } catch (err) {
      console.error(err);
      toast.error('เกิดข้อผิดพลาด', {
        description: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#ffffff_80%,#f7f7f7_100%)] p-4 sm:p-8">

      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1040px] items-center justify-center sm:min-h-[calc(100vh-4rem)]">
        <div className="relative grid w-full max-w-[940px] overflow-hidden rounded-[8px] border border-[#e8e8e8] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.08)] md:grid-cols-[1fr_1fr]">
          <section className="order-2 px-8 py-10 md:order-2 md:px-16 md:py-16">
            <img 
              src={selectedCompany?.web_setting_logo || defaultLogo} 
              alt="Company Logo" 
              className="mx-auto mb-4 h-10 w-auto object-contain transition-all duration-300" 
            />
            <PageTitle className="text-[42px] font-semibold leading-none tracking-[-0.02em] text-primary-500 transition-colors duration-300">Welcome back</PageTitle>
            <p className="mt-3 text-sm leading-6 text-[#6f7582]">เข้าสู่ระบบเพื่อเริ่มงานของคุณ</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">


              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-[#1e2530]">UKHID</label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12 w-full rounded-md border border-[#cfd5df] bg-[#f8f9fb] px-3 text-base text-[#1b2330] outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                  placeholder="Enter your UKHID"
                  required
                  disabled={loading}
                  autoComplete="username"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#1e2530]">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 w-full rounded-md border border-[#cfd5df] bg-[#f8f9fb] px-3 pr-10 text-base text-[#1b2330] outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                    placeholder="••••••••••••"
                    required
                    disabled={loading}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#969696] transition hover:text-[#333333]"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FaEye className="h-4 w-4" /> : <FaEyeSlash className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#1e2530]">บริษัท / สาขา</label>
                <div className="relative" ref={companyDropdownRef}>
                  <div
                    onClick={() => {
                      if (!loading && !loadingCompanies) setIsCompanyOpen(!isCompanyOpen);
                    }}
                    className={`flex h-12 w-full items-center justify-between rounded-md border border-[#cfd5df] bg-[#f8f9fb] px-3 text-base outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100 ${
                      loading || loadingCompanies ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-primary-400'
                    } ${isCompanyOpen ? 'border-primary-400 ring-2 ring-primary-100' : ''}`}
                    tabIndex={0}
                  >
                    <span className={selectedCompanyId !== '' ? 'text-[#1b2330]' : 'text-gray-400'}>
                      {selectedCompanyId !== '' 
                        ? companies.find(c => c.id === selectedCompanyId)?.web_setting_name 
                        : '-- เลือกบริษัท --'}
                    </span>
                    <FaChevronDown className={`text-gray-400 transition-transform ${isCompanyOpen ? 'rotate-180' : ''}`} />
                  </div>

                  {isCompanyOpen && (
                    <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-md border border-gray-200 bg-white shadow-xl">
                      <div className="flex items-center border-b border-gray-100 px-3">
                        <FaMagnifyingGlass className="text-gray-400" />
                        <input
                          type="text"
                          placeholder="ค้นหาชื่อบริษัท..."
                          value={searchCompany}
                          onChange={(e) => setSearchCompany(e.target.value)}
                          className="w-full border-none px-2 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400"
                          autoFocus
                        />
                      </div>
                      <ul className="max-h-60 overflow-y-auto py-1">
                        {filteredCompanies.length > 0 ? (
                          filteredCompanies.map((company) => (
                            <li
                              key={company.id}
                              onClick={() => {
                                setSelectedCompanyId(company.id);
                                setIsCompanyOpen(false);
                                setSearchCompany('');
                              }}
                              className={`cursor-pointer px-4 py-2.5 text-sm transition-colors ${
                                selectedCompanyId === company.id
                                  ? 'bg-primary-50 text-primary-700 font-semibold'
                                  : 'text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              {company.web_setting_name}
                            </li>
                          ))
                        ) : (
                          <li className="px-4 py-3 text-center text-sm text-gray-500">
                            ไม่พบบริษัทที่ค้นหา
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center text-sm">
                <div className="flex items-center gap-2">
                  <input id="remember" type="checkbox" className="h-4 w-4 rounded border border-[#ccd2dc]" />
                  <label htmlFor="remember" className="text-sm text-[#4f5664]">
                    Remember me
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-black text-base font-semibold text-white shadow-[0_10px_18px_rgba(0,0,0,0.16)] transition-colors duration-300 hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <FaSpinner className="h-4 w-4 animate-spin" />
                    กำลังเข้าสู่ระบบ...
                  </>
                ) : (
                  'Sign in to your account'
                )}
              </button>
            </form>

            <p className="mt-6 text-sm text-[#5f6774]">หากลืมรหัสผ่าน กรุณาติดต่อฝ่ายทรัพยากรบุคคล (HR)</p>
          </section>

          <aside className="order-1 relative hidden min-h-[560px] overflow-hidden bg-[#111111] md:order-1 md:block">
            <img src={loginBg} alt="Showroom" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.45),rgba(0,0,0,0.08)_48%,rgba(0,0,0,0.18))]" />
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <p className="text-[22px] font-semibold leading-tight">ระบบจัดการโชว์รูมและงานขาย</p>
              <p className="mt-2 text-sm text-white/90">ใช้งานได้ครบในแพลตฟอร์มเดียว</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Login;