'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Phone, Mail, MapPin, CreditCard, Users, Building2 } from 'lucide-react';
import { authService } from '@/lib/services/authService';
import type { User as UserType } from '@/lib/types/auth';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(null);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push('/login');
      return;
    }
    setUser(authService.getUser());
  }, [router]);

  if (!user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="text-gray-400 text-sm">กำลังโหลด...</div>
      </div>
    );
  }

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username;
  const initials = (user.first_name?.[0] || user.username?.[0] || 'U').toUpperCase();

  const infoItems = [
    { icon: User, label: 'ชื่อผู้ใช้', value: user.username },
    { icon: Mail, label: 'อีเมล', value: user.email },
    { icon: Phone, label: 'เบอร์โทรศัพท์', value: user.tel },
    { icon: CreditCard, label: 'รหัสพนักงาน', value: user.ukh_id ? String(user.ukh_id) : null },
    { icon: Building2, label: 'สาขา', value: user.branch_id ? `สาขา ${user.branch_id}` : null },
    { icon: Users, label: 'ตำแหน่ง', value: user.duty },
    { icon: MapPin, label: 'ที่อยู่ปัจจุบัน', value: user.address_now },
  ].filter(item => item.value);

  const socialItems = [
    { label: 'LINE', value: user.line },
    { label: 'Facebook', value: user.facebook },
    { label: 'ธนาคาร', value: user.bank_name },
    { label: 'เลขบัญชี', value: user.bank_id },
  ].filter(item => item.value);

  return (
    <main className="flex-1 bg-gray-50 min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">

        {/* Header Card */}
        <div className="bg-white border border-gray-200 p-8 mb-6 flex items-center gap-6">
          <div className="w-20 h-20 bg-black text-white flex items-center justify-center text-3xl font-bold shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{fullName}</h1>
            <p className="text-gray-500 text-sm mt-1">{user.duty || 'พนักงาน'}</p>
            <span className={`inline-block mt-2 px-3 py-0.5 text-xs font-semibold border ${
              user.status === 'A' || user.on_off === '1'
                ? 'border-black text-black'
                : 'border-gray-300 text-gray-400'
            }`}>
              {user.status === 'A' || user.on_off === '1' ? 'ใช้งาน' : 'ไม่ใช้งาน'}
            </span>
          </div>
        </div>

        {/* Info Grid */}
        <div className="bg-white border border-gray-200 p-8 mb-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">ข้อมูลส่วนตัว</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {infoItems.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon size={16} className="mt-0.5 text-gray-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-gray-900">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Social / Bank */}
        {socialItems.length > 0 && (
          <div className="bg-white border border-gray-200 p-8 mb-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">ข้อมูลเพิ่มเติม</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {socialItems.map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-gray-900">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Account Dates */}
        {(user.acc_start || user.acc_end) && (
          <div className="bg-white border border-gray-200 p-8">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">ระยะเวลาบัญชี</h2>
            <div className="grid grid-cols-2 gap-6">
              {user.acc_start && (
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">วันที่เริ่มต้น</p>
                  <p className="text-sm font-medium text-gray-900">{user.acc_start}</p>
                </div>
              )}
              {user.acc_end && (
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">วันที่สิ้นสุด</p>
                  <p className="text-sm font-medium text-gray-900">{user.acc_end}</p>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
