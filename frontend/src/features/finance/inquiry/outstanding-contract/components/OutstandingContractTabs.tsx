import type { OutstandingContractTabId } from '../types'
import { IMPLEMENTED_TABS, OUTSTANDING_CONTRACT_TABS } from '../constants'
import { 
  TbCoin, 
  TbBox, 
  TbFileText, 
  TbReceipt, 
  TbUser, 
  TbUserShield, 
  TbArrowsExchange, 
  TbUsers, 
  TbMapSearch, 
  TbGavel, 
  TbCalendarOff 
} from 'react-icons/tb'

const TAB_ICONS: Record<OutstandingContractTabId, any> = {
  'outstanding': TbCoin,
  'product': TbBox,
  'contract': TbFileText,
  'payments': TbReceipt,
  'buyer': TbUser,
  'guarantor': TbUserShield,
  'status-change': TbArrowsExchange,
  'other-debtor': TbUsers,
  'collection': TbMapSearch,
  'legal': TbGavel,
  'suspension': TbCalendarOff,
}

interface OutstandingContractTabsProps {
  activeTab: OutstandingContractTabId
  onTabChange: (tab: OutstandingContractTabId) => void
}

const OutstandingContractTabs = ({ activeTab, onTabChange }: OutstandingContractTabsProps) => (
  <div className="px-4 pt-4 pb-1 bg-white border-b-2 border-gray-200 flex items-center">
    <div className="flex gap-0.5 overflow-x-auto scrollbar-hide">
      {OUTSTANDING_CONTRACT_TABS.map((tab) => {
        const isActive = activeTab === tab.id
        const isImplemented = IMPLEMENTED_TABS.has(tab.id)
        const Icon = TAB_ICONS[tab.id] || TbCoin
        
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`px-1.5 py-1 font-medium text-[11px] whitespace-nowrap rounded-t-lg transition-all duration-200 border-b-2 flex items-center gap-1 ${
              isActive
                ? 'text-primary-600 border-primary-500 bg-primary-50'
                : 'text-gray-600 border-transparent hover:text-gray-800 hover:bg-gray-50'
            } ${!isImplemented ? 'opacity-60' : ''}`}
          >
            <Icon className="w-3 h-3" />
            {tab.label}
          </button>
        )
      })}
    </div>
  </div>
)

export default OutstandingContractTabs
