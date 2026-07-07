import { Globe } from 'lucide-react';
import { StatusLocaleProvider } from '../hooks/StatusLocaleProvider';
import { useStatusLocale } from '../hooks/useStatusLocale';
import { mwUI } from '../ui';

interface MiddlewarePageShellProps {
  children: React.ReactNode;
}

function MiddlewarePageShellInner({ children }: MiddlewarePageShellProps) {
  const { locale } = useStatusLocale();

  return (
    <div className={mwUI.page.root}>
      <main className={mwUI.page.main}>{children}</main>

      <footer className={mwUI.page.footer}>
        <p className={mwUI.page.footerText}>
          <Globe className="h-3.5 w-3.5" />
          {locale === 'th'
            ? 'DT/IT ระบบสนับสนุน — หน้าสถานะการทำงาน (HTTP Status)'
            : 'DT/IT Support System — HTTP Status pages'}
        </p>
      </footer>
    </div>
  );
}

export function MiddlewarePageShell({ children }: MiddlewarePageShellProps) {
  return (
    <StatusLocaleProvider>
      <MiddlewarePageShellInner>{children}</MiddlewarePageShellInner>
    </StatusLocaleProvider>
  );
}
