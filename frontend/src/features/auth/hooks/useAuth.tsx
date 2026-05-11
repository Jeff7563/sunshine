// Auth Feature Hook
// Flow หลักของไฟล์นี้:
// 1) Login -> รับ token จาก backend
// 2) เก็บ token ลง localStorage
// 3) Decode JWT เพื่อประกอบข้อมูล account ที่ต้องใช้ใน UI
// 4) เก็บ account ลง state/localStorage
// 5) ตอน reload หน้า ให้คืน session จาก token ที่เก็บไว้
import { useState, useEffect, useContext, createContext } from 'react';
import type { LoginCredentials, Account } from '../types';
import type { UserMenu } from '../../../services/menuApi';
import { authAPI } from '../services/authApi';
import { useLocalStorage } from '../../../hooks';

interface AuthContextType {
  account: Account | null;
  token: string | null;
  menus: UserMenu[];
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (menuPath: string, action?: string) => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

type StoredAccount = Partial<Account> & { acc_user: string };

const buildEmptyAccount = (accUser: string): Account => ({
  acc_id: 0,
  acc_user: accUser,
  acc_fname: '',
  acc_lname: '',
  department: '',
  department_key: '',
  department_group: '',
  group_com_id_acc: 0,
  branch_id: 0,
  position_id: 0,
  dep_id: 0,
  ukh_id: 0,
  id_card: '',
  acc_sex: '',
  pre_name_acc: 0,
  nick_name_acc: '',
  acc_line: '',
  acc_facebook: '',
  acc_pic_show_name: '',
  acc_address: '',
  acc_address_now: '',
  acc_start: '',
  acc_end: '',
  on_off: '',
  off_status: '',
  signature_acc: '',
  bank_id: '',
  bank_name: '',
});

// เติมค่า default ให้ครบทุก field ของ Account
// เพื่อป้องกันการอ่านค่า undefined ในหน้า UI
const normalizeAccount = (stored: Partial<Account>): Account => {
  const accUser = String(stored.acc_user ?? '');
  return {
    ...buildEmptyAccount(accUser),
    ...stored,
    acc_user: accUser,
  };
};

const decodeBase64UrlUtf8 = (input: string): string => {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64.padEnd(Math.ceil(b64.length / 4) * 4, '=');
  const binary = atob(padded);

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder('utf-8').decode(bytes);
  }

  let percentEncoded = '';
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i] ?? 0;
    percentEncoded += `%${byte.toString(16).padStart(2, '0')}`;
  }
  return decodeURIComponent(percentEncoded);
};

// แปลง JWT payload (base64url) -> object
// ถ้า token ผิดรูปแบบจะคืน null
const decodeJwtPayload = (token: string): any | null => {
  try {
    const parts = token.split('.');
    if (parts.length < 2) {
      return null;
    }
    const payloadPart = parts[1];
    if (!payloadPart) {
      return null;
    }
    return JSON.parse(decodeBase64UrlUtf8(payloadPart));
  } catch {
    return null;
  }
};

// รองรับทั้ง payload แบบใหม่ (flat claims)
// และแบบเก่า (nested data.identity/profile/department)
const accountFromToken = (token: string): StoredAccount => {
  const payload = decodeJwtPayload(token) ?? {};
  const data = payload.data ?? {};
  const identity = data.identity ?? {};
  const profile = data.profile ?? {};
  const department = data.department ?? {};

  const accUser = String(
    payload.acc_user ?? identity.acc_user ?? data.acc_user ?? payload.sub ?? ''
  );

  return {
    acc_user: accUser,
    acc_id: Number(payload.acc_id ?? identity.acc_id ?? data.acc_id ?? 0),
    ukh_id: Number(payload.ukh_id ?? identity.ukh_id ?? data.ukh_id ?? 0),
    acc_fname: String(payload.acc_fname ?? profile.acc_fname ?? data.acc_fname ?? ''),
    acc_lname: String(payload.acc_lname ?? profile.acc_lname ?? data.acc_lname ?? ''),
    nick_name_acc: String(payload.nickname ?? profile.nickname ?? data.nickname ?? ''),
    department: String(payload.department ?? department.department ?? data.department ?? ''),
    department_key: String(payload.department_key ?? department.department_key ?? data.department_key ?? ''),
    department_group: String(payload.department_group ?? department.department_group ?? data.department_group ?? ''),
    dep_id: Number(payload.dep_id ?? department.dep_id ?? data.dep_id ?? 0),
  };
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useLocalStorage<string | null>('uiukhtoken', null);
  const [storedAccount, setStoredAccount] = useLocalStorage<StoredAccount | null>('currentAccount', null);
  const [storedMenus, setStoredMenus] = useLocalStorage<UserMenu[]>('userMenus', []);
  const [account, setAccount] = useState<Account | null>(storedAccount ? normalizeAccount(storedAccount) : null);
  const [menus, setMenus] = useState<UserMenu[]>(storedMenus);
  const [loading, setLoading] = useState(true);

  const persistToken = (value: string | null) => {
    setToken(value);
  };

  const hydrateAccount = async (base: StoredAccount): Promise<StoredAccount> => {
    return base;
  };

  // ตอนเริ่มแอปหรือ token เปลี่ยน:
  // - ถ้าไม่มี token -> clear session
  // - ถ้ามี storedAccount -> restore เร็วจาก localStorage
  // - ถ้าไม่มี storedAccount -> decode จาก token แล้วเก็บใหม่
  useEffect(() => {
    const loadAccount = async () => {
      setLoading(true);

      if (!token) {
        setAccount(null);
        setStoredAccount(null);
        setLoading(false);
        return;
      }

      const parsedAccount = accountFromToken(token);
      const hasAccountFromToken =
        parsedAccount.acc_user !== '' ||
        (parsedAccount.acc_fname ?? '') !== '' ||
        (parsedAccount.acc_lname ?? '') !== '';

      if (hasAccountFromToken) {
        const hydrated = await hydrateAccount(parsedAccount);
        setAccount(normalizeAccount(hydrated));
        setStoredAccount(hydrated);
        setLoading(false);
        return;
      }

      if (storedAccount) {
        setAccount(normalizeAccount(storedAccount));
      } else {
        setAccount(null);
      }
      setLoading(false);
    };

    loadAccount();
  }, [token]);

  const login = async (credentials: LoginCredentials) => {
    const result = await authAPI.login(credentials);

    // Login สำเร็จ: เก็บ token + แปลง account จาก token
    if (result.success && result.data) {
      const nextToken = result.data.uiukhtoken || result.data.token;
      persistToken(nextToken || null);

      if (nextToken) {
        const parsedAccount = accountFromToken(nextToken);
        const hydrated = await hydrateAccount(parsedAccount);
        setAccount(normalizeAccount(hydrated));
        setStoredAccount(hydrated);
      } else {
        setAccount(null);
        setStoredAccount(null);
      }
      setMenus([]);
      setStoredMenus([]);

      return { success: true };
    }

    return { success: false, error: result.error };
  };

  const logout = async () => {
    // Logout: แจ้ง backend แล้วล้าง session ฝั่ง client ทั้งหมด
    await authAPI.logout();
    persistToken(null);
    setAccount(null);
    setStoredAccount(null);
    setMenus([]);
    setStoredMenus([]);
  };

  const refreshUser = async () => {
    // refreshUser ใน flow ปัจจุบันคือ re-hydrate account จาก token เดิม
    if (token) {
      const parsedAccount = accountFromToken(token);
      const hydrated = await hydrateAccount(parsedAccount);
      setAccount(normalizeAccount(hydrated));
      setStoredAccount(hydrated);
      setMenus([]);
      setStoredMenus([]);
    }
  };

  const hasPermission = (menuPath: string, action: string = 'view'): boolean => {
    // ระบบ permission จะทำงานเมื่อมีเมนูจาก backend
    if (!menus || menus.length === 0) {
      return false;
    }

    const targetMenu = menus.find((m) => m.path === menuPath);
    if (!targetMenu) return false;

    return !!(targetMenu.permissions as any)[action];
  };

  const isAdmin = (): boolean => {
    return false;
  };

  const value: AuthContextType = {
    account,
    token,
    menus,
    isAuthenticated: !!token,
    loading,
    login,
    logout,
    refreshUser,
    hasPermission,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default useAuth;