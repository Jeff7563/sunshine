import { BodyText } from '@/components/data-display/Typography';

export const ValuationFormShell = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 md:p-8">
    <div className="flex flex-col gap-6">{children}</div>
  </div>
);

export const ValuationSection = ({
  title,
  children,
  showDivider = true,
}: {
  title: string;
  children: React.ReactNode;
  showDivider?: boolean;
}) => (
  <section className="space-y-4">
    {showDivider && <hr className="border-gray-100" />}
    <BodyText className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
      {title}
    </BodyText>
    {children}
  </section>
);

/** Grid 12 cols — same pattern as stock/receive */
export const ValuationGrid = ({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`grid grid-cols-12 gap-x-4 gap-y-4 ${className}`}>{children}</div>
);

export const ValuationCol = ({
  span = 12,
  children,
  className = '',
}: {
  span?: 3 | 4 | 6 | 8 | 12;
  children: React.ReactNode;
  className?: string;
}) => {
  const spanClass = {
    3: 'col-span-12 sm:col-span-6 lg:col-span-3',
    4: 'col-span-12 sm:col-span-6 lg:col-span-4',
    6: 'col-span-12 sm:col-span-6',
    8: 'col-span-12 lg:col-span-8',
    12: 'col-span-12',
  }[span];

  return <div className={`${spanClass} ${className}`}>{children}</div>;
};
