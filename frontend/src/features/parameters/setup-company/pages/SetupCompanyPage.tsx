import { useState } from 'react';
import { TbShieldCheck, TbCurrencyDollar, TbUserCog, TbTextWrap, TbUsers, TbStar } from 'react-icons/tb';

import InsuranceSetup from '../../insurance-companies/pages/InsuranceSetup';
import FinanceSetup from '../../finance-companies/pages/FinanceSetup';
import CreditorProfileSetup from '../../creditor-profiles/pages/CreditorProfileSetup';
import NamePrefixSetup from '../../name-prefixes/pages/NamePrefixSetup';
import CustomerGroupSetup from '../../customer-groups/pages/CustomerGroupSetup';
import CustomerGradeSetup from '../../customer-grades/pages/CustomerGradeSetup';

export interface TabConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const tabConfigs: TabConfig[] = [
  { id: 'insurance-companies', label: 'บริษัทประกันภัย', icon: TbShieldCheck },
  { id: 'finance-companies', label: 'บริษัทไฟแนนซ์', icon: TbCurrencyDollar },
  { id: 'creditor-profiles', label: 'ประวัติเจ้าหนี้', icon: TbUserCog },
  { id: 'name-prefixes', label: 'คำนำหน้าชื่อ', icon: TbTextWrap },
  { id: 'customer-groups', label: 'กลุ่มลูกค้า', icon: TbUsers },
  { id: 'customer-grades', label: 'เกรดลูกค้า', icon: TbStar },
];

const SetupCompanyPage = () => {
  const [activeTab, setActiveTab] = useState('insurance-companies');

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'insurance-companies':
        return <InsuranceSetup />;
      case 'finance-companies':
        return <FinanceSetup />;
      case 'creditor-profiles':
        return <CreditorProfileSetup />;
      case 'name-prefixes':
        return <NamePrefixSetup />;
      case 'customer-groups':
        return <CustomerGroupSetup />;
      case 'customer-grades':
        return <CustomerGradeSetup />;
      default:
        return <InsuranceSetup />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex overflow-x-auto">
          {tabConfigs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 whitespace-nowrap transition-all duration-200 border-b-2 flex-shrink-0
                  ${isActive
                    ? 'border-primary-600 text-primary-700 bg-primary-50 font-bold'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <IconComponent className={`w-5 h-5 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                <span className="text-sm">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="min-w-0">
        {renderActiveComponent()}
      </div>
    </div>
  );
};

export default SetupCompanyPage;