import type { IconType } from "react-icons";
import { FaExclamationTriangle } from "react-icons/fa";
import { FaPercent } from "react-icons/fa6";
import { BodyText } from "@/components";
import { RATE_TYPE_LABELS, type RateType } from '@/regionAPI/sl/sl_interest_rates/constants';

export interface RateTabItem {
  id: RateType;
  label: string;
  icon: IconType;
}

export const RATE_TABS: RateTabItem[] = [
  { id: "interest", label: RATE_TYPE_LABELS.interest, icon: FaPercent },
  {
    id: "penalty",
    label: RATE_TYPE_LABELS.penalty,
    icon: FaExclamationTriangle,
  },
];

interface RatesTabSwitchProps {
  activeTab: RateType;
  onTabChange: (tab: RateType) => void;
}

const RatesTabSwitch = ({ activeTab, onTabChange }: RatesTabSwitchProps) => (
  <div
    className="flex flex-wrap gap-1 border-b border-gray-200"
    role="tablist"
    aria-label="ประเภทอัตรา"
  >
    {RATE_TABS.map((tab) => {
      const TabIcon = tab.icon;
      const isActive = activeTab === tab.id;

      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onTabChange(tab.id)}
          className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            isActive
              ? "border-primary-500 text-primary-500"
              : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
          }`}
        >
          <TabIcon size={16} />
          <BodyText
            as="span"
            className={isActive ? "font-semibold text-primary-500" : undefined}
          >
            {tab.label}
          </BodyText>
        </button>
      );
    })}
  </div>
);

export default RatesTabSwitch;
