import type { OutstandingContractTabId } from '../types'
import { IMPLEMENTED_TABS, OUTSTANDING_CONTRACT_TABS } from '../constants'

interface OutstandingContractTabsProps {
  activeTab: OutstandingContractTabId
  onTabChange: (tab: OutstandingContractTabId) => void
}

const OutstandingContractTabs = ({ activeTab, onTabChange }: OutstandingContractTabsProps) => (
  <div className="border-b border-zinc-100 bg-gray-50/50">
    <div className="flex overflow-x-auto px-4 scrollbar-thin">
      {OUTSTANDING_CONTRACT_TABS.map((tab) => {
        const isActive = activeTab === tab.id
        const isImplemented = IMPLEMENTED_TABS.has(tab.id)
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`shrink-0 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
              isActive
                ? 'text-primary-600 border-primary-500 bg-white'
                : 'text-zinc-500 border-transparent hover:text-zinc-700 hover:bg-zinc-50'
            } ${!isImplemented ? 'opacity-60' : ''}`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  </div>
)

export default OutstandingContractTabs
