import { PageTitle } from '@/components';
import { useEffect, useMemo, useRef, useState } from 'react';

type ScriptStatus = 'idle' | 'loading' | 'ready' | 'error';

const containerStyle: React.CSSProperties = {
  height: 'calc(100vh - 24px)',
  border: '1px solid #d8dee8',
  borderRadius: 12,
  overflow: 'hidden',
  background: '#ffffff',
};

const shellStyle: React.CSSProperties = {
  minHeight: '100vh',
  padding: 12,
  background: '#f4f7fb',
};

const loadScript = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.src = src;
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true';
      resolve();
    });
    script.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)));
    document.head.appendChild(script);
  });
};

const VendorReportDesignerPage = () => {
  const containerId = useMemo(() => 'stimulsoft-designer-host', []);
  const [status, setStatus] = useState<ScriptStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const designerRef = useRef<unknown>(null);

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      try {
        setStatus('loading');

        await loadScript('https://cdn.stimulsoft.com/reports-js/2026.2.2/stimulsoft.reports.js');
        await loadScript('https://cdn.stimulsoft.com/reports-js/2026.2.2/stimulsoft.designer.js');

        const win = window as Window & {
          Stimulsoft?: {
            Base: { StiLicense: { Key: string } };
            Designer: {
              StiDesignerOptions: new () => {
                appearance: { fullScreenMode: boolean };
              };
              StiDesigner: new (options: unknown, elementId: string, flag: boolean) => {
                report: unknown;
                renderHtml: (container: string) => void;
              };
            };
            Report: {
              StiReport: new () => unknown;
            };
          };
        };

        if (!win.Stimulsoft) {
          throw new Error('Stimulsoft global not found after script load');
        }

        const licenseKey = (import.meta.env.VITE_STIMULSOFT_LICENSE_KEY as string | undefined) ?? '';
        if (licenseKey) {
          win.Stimulsoft.Base.StiLicense.Key = licenseKey;
        }

        const options = new win.Stimulsoft.Designer.StiDesignerOptions();
        options.appearance.fullScreenMode = false;

        const designer = new win.Stimulsoft.Designer.StiDesigner(options, 'StiDesigner', false);
        const report = new win.Stimulsoft.Report.StiReport();

        designer.report = report;

        if (!isMounted) {
          return;
        }

        designer.renderHtml(containerId);
        designerRef.current = designer;
        setStatus('ready');
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'Failed to initialize report designer');
      }
    };

    bootstrap();

    return () => {
      isMounted = false;
      designerRef.current = null;
    };
  }, [containerId]);

  return (
    <div style={shellStyle}>
      <PageTitle style={{ margin: '0 0 10px' }}>Report Designer (Ready-made)</PageTitle>
      <p style={{ margin: '0 0 12px', color: '#495668' }}>
        This page uses Stimulsoft Designer via CDN. Set VITE_STIMULSOFT_LICENSE_KEY in frontend env for production use.
      </p>

      {status === 'loading' ? <p style={{ marginTop: 0 }}>Loading designer library...</p> : null}
      {status === 'error' ? (
        <p style={{ marginTop: 0, color: '#b42318' }}>
          Failed to load designer: {errorMessage}
        </p>
      ) : null}

      <div id={containerId} style={containerStyle} />
    </div>
  );
};

export default VendorReportDesignerPage;
