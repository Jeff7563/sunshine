import { useState } from "react";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import RatesTabSwitch from "../components/RatesTabSwitch";
import { PAGE_ICON, type RateType } from '@/regionAPI/sl/sl_interest_rates/constants';
import {
  InterestRateTabPanel,
  PenaltyRateTabPanel,
} from "../components/RateTabPanel";

const InterestRatesPage = () => {
  const [activeTab, setActiveTab] = useState<RateType>("interest");
  const [isSaving, setIsSaving] = useState(false);

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าดอกเบี้ย"
        subtitle="จัดการข้อมูลอัตราดอกเบี้ยและอัตราเบี้ยปรับ"
        icon={PAGE_ICON}
      />

      <RatesTabSwitch activeTab={activeTab} onTabChange={setActiveTab} />

      <div role="tabpanel">
        {activeTab === "interest" ? (
          <InterestRateTabPanel
            key="interest"
            isSaving={isSaving}
            onSavingChange={setIsSaving}
          />
        ) : (
          <PenaltyRateTabPanel
            key="penalty"
            isSaving={isSaving}
            onSavingChange={setIsSaving}
          />
        )}
      </div>
    </div>
  );
};

export default InterestRatesPage;
