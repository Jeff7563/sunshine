import { BodyText } from '@/components/data-display/Typography';

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}

export function InfoRow({ icon, label, children }: InfoRowProps) {
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 mt-0.5 text-gray-400">{icon}</div>
      <div>
        <BodyText
          as="p"
          className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
        >
          {label}
        </BodyText>
        {children}
      </div>
    </div>
  );
}
