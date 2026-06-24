import { PageTitle } from '@/components';
import { useState, useEffect, useRef, type FormEvent, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authRegionAPI } from '../../../regionAPI/auth';
import type { UserCompanyDto } from '../../../regionAPI/auth/types';
import { FaEye, FaEyeSlash, FaSpinner, FaChevronDown, FaMagnifyingGlass } from 'react-icons/fa6';
import { useOnClickOutside } from 'usehooks-ts';
import { toast } from 'sonner';
// Static paths from public branding folder
const loginCover = '/branding/backgrounds/default-login-bg.jpg';
const defaultLogo = '/branding/logos/default-logo.png';
import { applyTheme, applyFonts, applyFavicon, applyBrowserTitle, applyTextColor } from '../../../utils';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | ''>('');
  
  // เธชเธ–เธฒเธเธฐเธชเธณเธซเธฃเธฑเธ Searchable Dropdown
  const [isCompanyOpen, setIsCompanyOpen] = useState(false);
  const [searchCompany, setSearchCompany] = useState('');
  const companyDropdownRef = useRef<HTMLDivElement>(null);
  
  useOnClickOutside(companyDropdownRef, () => setIsCompanyOpen(false));

  const { login } = useAuth();
  const navigate = useNavigate();
  const [userCompanies, setUserCompanies] = useState<UserCompanyDto[]>([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);

  const handleUsernameBlur = async () => {
    if (!username.trim()) {
      setUserCompanies([]);
      setSelectedCompanyId('');
      return;
    }
    setLoadingCompanies(true);
    try {
      const companies = await authRegionAPI.getCompaniesByUsername(username);
      setUserCompanies(companies);
      if (companies.length > 0 && selectedCompanyId === '') {
        const firstCompany = companies[0];
        if (firstCompany) setSelectedCompanyId(firstCompany.company_os_id);
      } else if (companies.length === 0) {
        setSelectedCompanyId('');
      }
    } catch (e) {
      console.error(e);
      setUserCompanies([]);
      setSelectedCompanyId('');
    } finally {
      setLoadingCompanies(false);
    }
  };

  // เธเธฃเธญเธเธเธฃเธดเธฉเธฑเธ—เธ•เธฒเธกเธเธณเธเนเธเธซเธฒ
  const filteredCompanies = useMemo(() => {
    if (!searchCompany.trim()) return userCompanies;
    return userCompanies.filter(c => 
      c.company_name.toLowerCase().includes(searchCompany.toLowerCase())
    );
  }, [userCompanies, searchCompany]);

  // เน€เธเนเธ• Theme เธ•เธฒเธกเธเธฃเธดเธฉเธฑเธ—เธ—เธตเนเน€เธฅเธทเธญเธ
  const selectedCompany = userCompanies.find(c => c.company_os_id === selectedCompanyId);
  
  // เนเธซเธฅเธ”เธฃเธนเธเธซเธเนเธฒ Login เธ•เธฒเธกเธเธฃเธดเธฉเธฑเธ—เธ—เธตเนเน€เธฅเธทเธญเธ
  const loginBg = useMemo(() => {
    if (selectedCompany && (selectedCompany as any).company_login_image) {
       return (selectedCompany as any).company_login_image;
    }
    return loginCover;
  }, [selectedCompanyId, selectedCompany]);

  useEffect(() => {
    if (selectedCompany) {
      const browser_title = selectedCompany.company_name;
      const font_family = (selectedCompany as any).font_family || 'Prompt';
      const font_size = (selectedCompany as any).font_size || '14px';
      const font_weight = (selectedCompany as any).font_weight || 'font-normal';
      const hover_color = (selectedCompany as any).company_hover_color || null;
      const text_color = (selectedCompany as any).company_text_color || '#ffffff';

      applyTheme(selectedCompany.company_color || null, hover_color);
      applyTextColor(text_color);
      applyFonts({ family: font_family, size: font_size, weight: font_weight });
      applyFavicon((selectedCompany as any).company_favicon || null);
      applyBrowserTitle(browser_title);
    } else {
      applyTheme(null);
      applyTextColor(null);
      applyFonts(null);
      applyFavicon(null);
      applyBrowserTitle('Sunshine ERP');
    }
  }, [selectedCompany]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();



    setLoading(true);

    try {
      const result = await login({ 
        username, 
        password,
        company_os_id: selectedCompanyId !== '' ? selectedCompanyId : undefined
      });
      if (result.success) {
        if (selectedCompany) {
          const browser_title = selectedCompany.company_name;
          const font_family = (selectedCompany as any).font_family || 'Prompt';
          const font_size = (selectedCompany as any).font_size || '14px';
          const font_weight = (selectedCompany as any).font_weight || 'font-normal';
          const copyright_text = (selectedCompany as any).copyright_text || 'Copyright \u00a9 2026 Sunshine ERP. All rights reserved.';

          localStorage.setItem('primaryColor', selectedCompany.company_color || '');
          localStorage.setItem('fontFamily', font_family);
          localStorage.setItem('fontSize', font_size);
          localStorage.setItem('fontWeight', font_weight);
          localStorage.setItem('logoUrl', selectedCompany.company_logo || '');
          localStorage.setItem('faviconUrl', (selectedCompany as any).company_favicon || '');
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

        toast.success('เน€เธเนเธฒเธชเธนเนเธฃเธฐเธเธเธชเธณเน€เธฃเนเธ', {
          description: 'เธขเธดเธเธ”เธตเธ•เนเธญเธเธฃเธฑเธเน€เธเนเธฒเนเธเนเธเธฒเธเธฃเธฐเธเธ',
        });
        navigate('/dashboard');
      } else {
        toast.error('เน€เธเนเธฒเธชเธนเนเธฃเธฐเธเธเนเธกเนเธชเธณเน€เธฃเนเธ', {
          description: result.error || 'เธเธทเนเธญเธเธนเนเนเธเนเธซเธฃเธทเธญเธฃเธซเธฑเธชเธเนเธฒเธเนเธกเนเธ–เธนเธเธ•เนเธญเธ',
        });
      }
    } catch (err) {
      console.error(err);
      toast.error('เน€เธเธดเธ”เธเนเธญเธเธดเธ”เธเธฅเธฒเธ”', {
        description: 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธ•เธดเธ”เธ•เนเธญเน€เธเธดเธฃเนเธเน€เธงเธญเธฃเนเนเธ”เน เธเธฃเธธเธ“เธฒเธฅเธญเธเนเธซเธกเนเธญเธตเธเธเธฃเธฑเนเธ',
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
              src={selectedCompany?.company_logo || defaultLogo} 
              alt="Company Logo" 
              className="mx-auto mb-4 h-10 w-auto object-contain transition-all duration-300" 
            />
            <PageTitle className="text-[42px] font-semibold leading-none tracking-[-0.02em] text-primary-500 transition-colors duration-300">Welcome back</PageTitle>
            <p className="mt-3 text-sm leading-6 text-[#6f7582]">เน€เธเนเธฒเธชเธนเนเธฃเธฐเธเธเน€เธเธทเนเธญเน€เธฃเธดเนเธกเธเธฒเธเธเธญเธเธเธธเธ“</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">


              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-[#1e2530]">UKHID</label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={handleUsernameBlur}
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
                    placeholder="โ€ขโ€ขโ€ขโ€ขโ€ขโ€ขโ€ขโ€ขโ€ขโ€ขโ€ขโ€ข"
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
                <label className="mb-2 block text-sm font-medium text-[#1e2530]">เธเธฃเธดเธฉเธฑเธ— / เธชเธฒเธเธฒ</label>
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
                        ? userCompanies.find(c => c.company_os_id === selectedCompanyId)?.company_name 
                        : '-- เน€เธฅเธทเธญเธเธเธฃเธดเธฉเธฑเธ— --'}
                    </span>
                    <FaChevronDown className={`text-gray-400 transition-transform ${isCompanyOpen ? 'rotate-180' : ''}`} />
                  </div>

                  {isCompanyOpen && (
                    <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-md border border-gray-200 bg-white shadow-xl">
                      <div className="flex items-center border-b border-gray-100 px-3">
                        <FaMagnifyingGlass className="text-gray-400" />
                        <input
                          type="text"
                          placeholder="เธเนเธเธซเธฒเธเธทเนเธญเธเธฃเธดเธฉเธฑเธ—..."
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
                              key={company.company_os_id}
                              onClick={() => {
                                setSelectedCompanyId(company.company_os_id);
                                setIsCompanyOpen(false);
                                setSearchCompany('');
                              }}
                              className={`cursor-pointer px-4 py-2.5 text-sm transition-colors ${
                                selectedCompanyId === company.company_os_id
                                  ? 'bg-primary-50 text-primary-700 font-semibold'
                                  : 'text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              {company.company_name}
                            </li>
                          ))
                        ) : (
                          <li className="px-4 py-3 text-center text-sm text-gray-500">
                            เนเธกเนเธเธเธเธฃเธดเธฉเธฑเธ—เธ—เธตเนเธเนเธเธซเธฒ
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
                    เธเธณเธฅเธฑเธเน€เธเนเธฒเธชเธนเนเธฃเธฐเธเธ...
                  </>
                ) : (
                  'Sign in to your account'
                )}
              </button>
            </form>

            <p className="mt-6 text-sm text-[#5f6774]">เธซเธฒเธเธฅเธทเธกเธฃเธซเธฑเธชเธเนเธฒเธ เธเธฃเธธเธ“เธฒเธ•เธดเธ”เธ•เนเธญเธเนเธฒเธขเธ—เธฃเธฑเธเธขเธฒเธเธฃเธเธธเธเธเธฅ (HR)</p>
          </section>

          <aside className="order-1 relative hidden min-h-[560px] overflow-hidden bg-[#111111] md:order-1 md:block">
            <img src={loginBg} alt="Showroom" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.45),rgba(0,0,0,0.08)_48%,rgba(0,0,0,0.18))]" />
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <p className="text-[22px] font-semibold leading-tight">เธฃเธฐเธเธเธเธฑเธ”เธเธฒเธฃเนเธเธงเนเธฃเธนเธกเนเธฅเธฐเธเธฒเธเธเธฒเธข</p>
              <p className="mt-2 text-sm text-white/90">เนเธเนเธเธฒเธเนเธ”เนเธเธฃเธเนเธเนเธเธฅเธ•เธเธญเธฃเนเธกเน€เธ”เธตเธขเธง</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Login;
