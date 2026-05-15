import { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMenu } from '../../../hooks';

interface ProtectedMenuRouteProps {
  children: ReactNode;
}

const normalizePath = (path: string): string => {
  if (!path) return '/';
  if (path.length > 1 && path.endsWith('/')) {
    return path.slice(0, -1);
  }
  return path;
};

/**
 * Component สำหรับป้องกันเส้นทางตามสิทธิ์เมนู
 * ถ้าไม่มีสิทธิ์เข้าถึงเมนูนี้ จะ redirect ไปหน้าแรกที่มีสิทธิ์
 */
export const ProtectedMenuRoute = ({ children }: ProtectedMenuRouteProps) => {
  const { menus, loading, error } = useMenu();
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = normalizePath(location.pathname);
  const flatMenus = menus.flatMap((menu) => [menu, ...(menu.children || [])]);
  const firstMenu = flatMenus[0];

  // รอโหลดข้อมูลเมนู
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  // เช็คว่ามีสิทธิ์เข้าถึง path นี้หรือไม่ (รองรับ route ย่อย เช่น /sales/promotions)
  const hasAccess = flatMenus.some((menu) => {
    const menuPath = normalizePath(menu.path || '/');
    return currentPath === menuPath || currentPath.startsWith(`${menuPath}/`);
  });

  const reason = (() => {
    if (error) return error;
    if (flatMenus.length === 0) {
      return 'ไม่พบเมนูที่ได้รับสิทธิ์สำหรับบัญชีนี้ หรือยังไม่ได้ผูก role/menu permission';
    }
    return `เส้นทาง ${currentPath} ไม่อยู่ในรายการเมนูที่บัญชีนี้ได้รับสิทธิ์`;
  })();

  if (!hasAccess) {
    return (
      <div className="fixed inset-0 z-[999] bg-[#eaf0f6]">
        <div className="mx-auto h-full w-full max-w-[1280px] bg-white">
          <div className="w-full h-full">
            <div className="flex items-center justify-between border-b border-slate-100 px-8 py-3 text-[11px] text-slate-400">
              <span className="font-semibold tracking-wide">evercheck</span>
              <span>Contact us</span>
            </div>

            <div className="px-6 py-12 md:py-16 h-[calc(100%-41px)] flex items-center justify-center">
              <div className="mx-auto w-full max-w-4xl text-center">
                <p className="text-xl text-slate-500 md:text-2xl">Error: 403 Forbidden</p>

                <div className="mt-4 select-none text-[110px] font-extrabold leading-none tracking-tight text-[#34d399] md:text-[220px]">
                  4<span className="inline-block animate-pulse">⊘</span>3
                </div>

                <p className="mx-auto mt-5 max-w-2xl text-base text-slate-500 md:text-lg">
                  คุณไม่มีสิทธิ์เข้าถึงหน้านี้
                </p>

                <p className="mx-auto mt-3 max-w-3xl text-sm text-slate-400 break-words md:text-base">
                  สาเหตุ: {reason}
                </p>

                <p className="mx-auto mt-1 max-w-3xl text-xs text-slate-400 break-words md:text-sm">
                  Path: {currentPath}
                </p>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => {
                      if (firstMenu) {
                        navigate(firstMenu.path);
                        return;
                      }
                      window.location.reload();
                    }}
                    className="rounded-sm bg-emerald-500 px-10 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                  >
                    Go back
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedMenuRoute;
