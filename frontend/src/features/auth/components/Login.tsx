import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { FaEye, FaEyeSlash, FaSpinner } from 'react-icons/fa6';
import { toast } from 'sonner';
import loginCover from '../../../assets/logo/image.jpg';
import logoUkh from '../../../assets/logo/logoukhblack2.png';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login({ username, password });
      if (result.success) {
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
            <img src={logoUkh} alt="UIUKH Logo" className="mx-auto mb-4 h-10 w-auto object-contain" />
            <h1 className="text-[42px] font-semibold leading-none tracking-[-0.02em] text-[#f28a2f]">Welcome back</h1>
            <p className="mt-3 text-sm leading-6 text-[#6f7582]">เข้าสู่ระบบเพื่อเริ่มงานของคุณ</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-[#1e2530]">UKHID</label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-12 w-full rounded-md border border-[#cfd5df] bg-[#f8f9fb] px-3 text-base text-[#1b2330] outline-none transition focus:border-[#df7f35] focus:ring-2 focus:ring-[#ffd5b2]"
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
                    className="h-12 w-full rounded-md border border-[#cfd5df] bg-[#f8f9fb] px-3 pr-10 text-base text-[#1b2330] outline-none transition focus:border-[#df7f35] focus:ring-2 focus:ring-[#ffd5b2]"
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
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-black text-base font-semibold text-white shadow-[0_10px_18px_rgba(0,0,0,0.16)] hover:bg-[#f28a2f] disabled:cursor-not-allowed disabled:opacity-60"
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
            <img src={loginCover} alt="Showroom" className="h-full w-full object-cover" />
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