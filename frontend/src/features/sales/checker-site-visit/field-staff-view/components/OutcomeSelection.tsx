import { TbCircleCheck, TbCircleX } from 'react-icons/tb';
import { SectionTitle } from '@/components/data-display/Typography';
import type { VisitOutcome } from '@/regionAPI/sl/pageHooks/checker-site-visit/types';

interface OutcomeSelectionProps {
  outcome: VisitOutcome | null;
  onSelect: (outcome: VisitOutcome) => void;
}

export function OutcomeSelection({ outcome, onSelect }: OutcomeSelectionProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
        <SectionTitle as="h2" className="text-sm text-gray-800">
          <span className="text-red-500 mr-1">*</span>ผลการลงพื้นที่
        </SectionTitle>
      </div>
      <div className="p-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelect('approve')}
          className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all active:scale-95
            ${outcome === 'approve' ? 'border-emerald-400 bg-emerald-50 shadow-md shadow-emerald-100/60' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
        >
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${outcome === 'approve' ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-400'}`}
          >
            <TbCircleCheck size={24} />
          </div>
          <div className="text-center">
            <SectionTitle
              as="p"
              className={`text-sm ${outcome === 'approve' ? 'text-emerald-700' : 'text-gray-700'}`}
            >
              อนุมัติ
            </SectionTitle>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onSelect('disapprove')}
          className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all active:scale-95
            ${outcome === 'disapprove' ? 'border-red-400 bg-red-50 shadow-md shadow-red-100/60' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
        >
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${outcome === 'disapprove' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-400'}`}
          >
            <TbCircleX size={24} />
          </div>
          <div className="text-center">
            <SectionTitle
              as="p"
              className={`text-sm ${outcome === 'disapprove' ? 'text-red-700' : 'text-gray-700'}`}
            >
              ไม่ผ่าน
            </SectionTitle>
          </div>
        </button>
      </div>
    </div>
  );
}
