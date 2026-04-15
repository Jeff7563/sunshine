'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Phone, Mail, MapPin, CreditCard, Users, Building2, Pencil, X, Check } from 'lucide-react';
import { authService } from '@/lib/services/authService';
import type { User as UserType } from '@/lib/types/auth';

interface EditForm {
  tel: string;
  email: string;
  line: string;
  facebook: string;
  nick_name: string;
  address: string;
  address_now: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<EditForm>({ tel: '', email: '', line: '', facebook: '', nick_name: '', address: '', address_now: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push('/login');
      return;
    }
    const u = authService.getUser();
    setUser(u);
    if (u) {
      setForm({
        tel: u.tel || '',
        email: u.email || '',
        line: u.line || '',
        facebook: u.facebook || '',
        nick_name: u.nick_name || '',
        address: u.address || '',
        address_now: u.address_now || '',
      });
    }
  }, [router]);

  const handleEdit = () => {
    setIsEditing(true);
    setError('');
    setSuccess('');
  };

  const handleCancel = () => {
    if (user) {
      setForm({
        tel: user.tel || '',
        email: user.email || '',
        line: user.line || '',
        facebook: user.facebook || '',
        nick_name: user.nick_name || '',
        address: user.address || '',
        address_now: user.address_now || '',
      });
    }
    setIsEditing(false);
    setError('');
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const result = await authService.updateProfile(user.id, form);
      if (result.success) {
        setUser({ ...user, ...form });
        setIsEditing(false);
        setSuccess('บันทึกข้อมูลสำเร็จ');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(result.message || 'ไม่สามารถบันทึกได้');
      }
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <div className="text-gray-400 text-sm">กำลังโหลด...</div>
      </div>
    );
  }

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username;
  const initials = (user.first_name?.[0] || user.username?.[0] || 'U').toUpperCase();

  return (
    <main className="flex-1 bg-gray-50 min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">

        {/* Header Card */}
        <div className="bg-white border border-gray-200 p-8 mb-6 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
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
          {!isEditing ? (
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-5 py-2 text-xs font-semibold border border-black text-black hover:bg-black hover:text-white transition-all shrink-0"
            >
              <Pencil size={14} />
              แก้ไขข้อมูล
            </button>
          ) : (
            <div className="flex gap-2 shrink-0">
              <button
                onClick={handleCancel}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-gray-300 text-gray-600 hover:bg-gray-100 transition-all"
              >
                <X size={14} />
                ยกเลิก
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-black text-white hover:bg-gray-800 transition-all disabled:opacity-50"
              >
                <Check size={14} />
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>
          )}
        </div>

        {/* Alert messages */}
        {error && (
          <div className="mb-4 px-4 py-3 border border-red-300 bg-red-50 text-red-700 text-sm">{error}</div>
        )}
        {success && (
          <div className="mb-4 px-4 py-3 border border-green-300 bg-green-50 text-green-700 text-sm">{success}</div>
        )}

        {/* Read-only info */}
        <div className="bg-white border border-gray-200 p-8 mb-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">ข้อมูลบัญชี</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              { icon: User, label: 'ชื่อผู้ใช้', value: user.username },
              { icon: CreditCard, label: 'รหัสพนักงาน', value: user.ukh_id ? String(user.ukh_id) : null },
              { icon: Building2, label: 'สาขา', value: user.branch_id ? `สาขา ${user.branch_id}` : null },
              { icon: Users, label: 'ตำแหน่ง', value: user.duty },
            ].filter(i => i.value).map(({ icon: Icon, label, value }) => (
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

        {/* Editable info */}
        <div className="bg-white border border-gray-200 p-8 mb-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">ข้อมูลติดต่อ</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field icon={Phone} label="เบอร์โทรศัพท์" value={form.tel} field="tel" isEditing={isEditing} onChange={v => setForm(f => ({ ...f, tel: v }))} />
            <Field icon={Mail} label="อีเมล" value={form.email} field="email" isEditing={isEditing} onChange={v => setForm(f => ({ ...f, email: v }))} />
            <Field icon={User} label="ชื่อเล่น" value={form.nick_name} field="nick_name" isEditing={isEditing} onChange={v => setForm(f => ({ ...f, nick_name: v }))} />
          </div>
        </div>

        {/* Social */}
        <div className="bg-white border border-gray-200 p-8 mb-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">โซเชียล</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="LINE ID" value={form.line} field="line" isEditing={isEditing} onChange={v => setForm(f => ({ ...f, line: v }))} />
            <Field label="Facebook" value={form.facebook} field="facebook" isEditing={isEditing} onChange={v => setForm(f => ({ ...f, facebook: v }))} />
          </div>
        </div>

        {/* Address */}
        <div className="bg-white border border-gray-200 p-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">ที่อยู่</h2>
          <div className="grid grid-cols-1 gap-6">
            <Field icon={MapPin} label="ที่อยู่ตามทะเบียนบ้าน" value={form.address} field="address" isEditing={isEditing} onChange={v => setForm(f => ({ ...f, address: v }))} textarea />
            <Field icon={MapPin} label="ที่อยู่ปัจจุบัน" value={form.address_now} field="address_now" isEditing={isEditing} onChange={v => setForm(f => ({ ...f, address_now: v }))} textarea />
          </div>
        </div>

      </div>
    </main>
  );
}

function Field({
  icon: Icon,
  label,
  value,
  isEditing,
  onChange,
  textarea = false,
}: {
  icon?: React.ElementType;
  label: string;
  value: string;
  field: string;
  isEditing: boolean;
  onChange: (v: string) => void;
  textarea?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      {Icon && <Icon size={16} className="mt-0.5 text-gray-400 shrink-0" />}
      <div className="flex-1">
        <p className="text-xs text-gray-400 mb-1">{label}</p>
        {isEditing ? (
          textarea ? (
            <textarea
              value={value}
              onChange={e => onChange(e.target.value)}
              rows={2}
              className="w-full text-sm border border-gray-300 px-3 py-1.5 focus:outline-none focus:border-black resize-none"
            />
          ) : (
            <input
              type="text"
              value={value}
              onChange={e => onChange(e.target.value)}
              className="w-full text-sm border border-gray-300 px-3 py-1.5 focus:outline-none focus:border-black"
            />
          )
        ) : (
          <p className="text-sm font-medium text-gray-900">{value || <span className="text-gray-300">-</span>}</p>
        )}
      </div>
    </div>
  );
}


