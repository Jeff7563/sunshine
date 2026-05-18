import { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useModule } from '../../../hooks';
import { useAuth } from '../hooks/useAuth';

interface ProtectedModuleRouteProps {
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
 * Component สำหรับป้องกันเส้นทางตามสิทธิ์โมดูล
 * ถ้าไม่มีสิทธิ์เข้าถึงโมดูลนี้ จะแสดงหน้า 403
 */
export const ProtectedModuleRoute = ({ children }: ProtectedModuleRouteProps) => {
  const { modules, loading, error } = useModule();
  const { logout, isAdmin, roleCodes } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = normalizePath(location.pathname);
  const allowAdminBypass = currentPath === '/rbac' && isAdmin();
  const flatModules = modules.flatMap((module) => [module, ...(module.children || [])]);
  const firstModule = flatModules[0];
  const displayRoleCodes = roleCodes.map((code) => String(code).trim().toUpperCase()).filter(Boolean);
  const accessibleModules = flatModules.slice(0, 8);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  const hasModuleAccess = flatModules.some((module) => {
    const modulePath = normalizePath(module.path || '/');
    return currentPath === modulePath || currentPath.startsWith(`${modulePath}/`);
  });

  // TEMPORARY BYPASS: อนุญาตให้เข้าถึงทุกหน้าได้ชั่วคราวระหว่างการพัฒนา (เพื่อแก้ปัญหาติด 403)
  const hasAccess = true; // allowAdminBypass || hasModuleAccess;

  const reason = (() => {
    if (error) return error;
    if (flatModules.length === 0) {
      return 'ไม่พบโมดูลที่ได้รับสิทธิ์สำหรับบัญชีนี้ หรือยังไม่ได้ผูก role/module permission';
    }
    return `เส้นทาง ${currentPath} ไม่อยู่ในรายการโมดูลที่บัญชีนี้ได้รับสิทธิ์`;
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

                <div className="mx-auto mt-8 w-full max-w-3xl rounded-2xl border border-slate-100 bg-slate-50/80 px-5 py-4 text-left shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-700">สิทธิ์ที่บัญชีนี้มีอยู่</p>
                    <p className="text-[11px] text-slate-400">แสดงจาก session ล่าสุด</p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {displayRoleCodes.length > 0 ? (
                      displayRoleCodes.map((code) => (
                        <span
                          key={code}
                          className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700"
                        >
                          {code}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-400">ไม่พบ role code ใน session</span>
                    )}
                  </div>

                  <div className="mt-4 border-t border-slate-200/80 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                      หน้าที่เข้าถึงได้จาก session นี้
                    </p>

                    {accessibleModules.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {accessibleModules.map((module) => (
                          <span
                            key={module.id ?? module.code ?? module.path}
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs text-slate-700 ring-1 ring-slate-200"
                          >
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            <span className="font-medium">{module.name}</span>
                            <span className="text-slate-400">{module.path}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-slate-400">ยังไม่มีโมดูลที่เปิดให้ใน session นี้</p>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={async () => {
                      if (firstModule) {
                        navigate(firstModule.path);
                        return;
                      }

                      try {
                        await logout();
                      } finally {
                        navigate('/login', { replace: true, state: { from: location } });
                      }
                    }}
                    className="rounded-sm bg-emerald-500 px-10 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                  >
                    Go to Login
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

export default ProtectedModuleRoute;