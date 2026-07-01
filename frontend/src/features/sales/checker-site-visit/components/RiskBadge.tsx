import { TbShieldCheck, TbShieldExclamation } from 'react-icons/tb';
import type { RiskLevel } from '@/regionAPI/sl/pageHooks/checker-site-visit/types';

interface RiskBadgeProps {
  riskLevel?: RiskLevel;
}

export const RiskBadge = ({ riskLevel }: RiskBadgeProps) => {
  const isHigh = riskLevel === 'high';
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-normal px-2 py-0.5 rounded-full border ${isHigh ? 'bg-red-50 text-red-600 border-red-200' : 'bg-yellow-50 text-yellow-600 border-yellow-200'}`}>
      {isHigh ? <TbShieldExclamation size={12} /> : <TbShieldCheck size={12} />}
      {isHigh ? 'ความเสี่ยงสูง' : 'ความเสี่ยง'}
    </span>
  );
};
