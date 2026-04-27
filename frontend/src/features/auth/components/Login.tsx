import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { FaGrip, FaSpinner, FaLock, FaArrowRightLong } from 'react-icons/fa6';
import Swal from 'sweetalert2';

const Login = () => {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login({ username: token, password: '' }); // ใช้ username field เก็บ token
      if (result.success) {
        await Swal.fire({
          icon: 'success',
          title: 'เข้าสู่ระบบสำเร็จ',
          text: 'ยินดีต้อนรับเข้าใช้งานระบบ',
          timer: 1500,
          showConfirmButton: false
        });
        navigate('/dashboard');
      } else {
        void Swal.fire({
          icon: 'error',
          title: 'เข้าสู่ระบบไม่สำเร็จ',
          text: result.error || 'Token ไม่ถูกต้องหรือหมดอายุแล้ว',
          confirmButtonColor: '#f97316'
        });
      }
    } catch (err) {
      void Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้ กรุณลองใหม่อีกครั้ง',
        confirmButtonColor: '#ff4444'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-500 via-orange-300 to-orange-100 p-4 font-sans">
      <div className="w-full max-w-md animate-fade-in-up">
        {/* Header Bar */}
        <div className="flex items-center gap-2 mb-2 px-1">
          <FaGrip className="w-5 h-5 text-white/90" />
          <h2 className="text-lg font-semibold text-white uppercase tracking-wider">Login</h2>
        </div>

        {/* Login Card - Reverted to Original Orange Tint */}
        <div className="bg-orange-50/80 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border border-white/40">
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Intranet Token */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-700 ml-1">
                Intranet Token
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400 group-focus-within:text-orange-600 transition-colors">
                  <FaLock className="w-4 h-4" />
                </div>
                <textarea
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-orange-200 rounded-2xl focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none transition-all duration-200 text-xs shadow-sm font-mono resize-none"
                  placeholder="วางโทเค็น JWT จาก Intranet API ที่นี่"
                  required
                  disabled={loading}
                  rows={6}
                />
              </div>
              <p className="text-xs text-gray-500 ml-1 mt-1">
                ได้รับโทเค็นจาก: https://intra.ungkuiheng.com/intranet/api_intranet/api_acc.php
              </p>
            </div>

            {/* Buttons */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-2xl font-bold text-sm hover:from-orange-600 hover:to-orange-700 hover:shadow-lg hover:shadow-orange-300/50 active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
              >
                {loading ? (
                  <>
                    <FaSpinner className="w-4 h-4 animate-spin" />
                    กำลังตรวจสอบโทเค็น...
                  </>
                ) : (
                  <>
                    เข้าสู่ระบบ
                    <FaArrowRightLong className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anuphan:wght@300;400;500;600;700&display=swap');
        
        * {
          font-family: 'Anuphan', sans-serif;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fadeInUp 0.4s ease-out; }
      `}</style>
    </div>
  );
};

export default Login;