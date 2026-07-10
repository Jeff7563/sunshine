import { TbFileSearch } from 'react-icons/tb'
import { StepFormLayout } from '@/components'
import { SalesStickyFormHeader } from '@/features/sales/components'
import { useAuth } from '@/regionAPI/auth/useAuth'
import OutstandingContractTabs from '../components/OutstandingContractTabs'
import { OutstandingContractToolsButtons } from '../components/OutstandingContractToolsButtons'
import { OutstandingContractDashboard } from '../components/OutstandingContractDashboard'
import OutstandingBalanceTab from '../components/tabs/OutstandingBalanceTab'
import ProductDetailsTab from '../components/tabs/ProductDetailsTab'
import ContractDetailsTab from '../components/tabs/ContractDetailsTab'
import PaymentListTab from '../components/tabs/PaymentListTab'
import BuyerDetailsTab from '../components/tabs/BuyerDetailsTab'
import GuarantorDetailsTab from '../components/tabs/GuarantorDetailsTab'
import StatusChangeTab from '../components/tabs/StatusChangeTab'
import OtherDebtorTab from '../components/tabs/OtherDebtorTab'
import CollectionTab from '../components/tabs/CollectionTab'
import LegalTab from '../components/tabs/LegalTab'
import SuspensionTab from '../components/tabs/SuspensionTab'
import PlaceholderTab from '../components/tabs/PlaceholderTab'
import { useOutstandingContract } from '../view/useOutstandingContract'

const OutstandingContractPage = () => {
  const { account } = useAuth()
  const state = useOutstandingContract()
  const {
    viewMode,
    activeTab,
    setActiveTab,
    handleSearch,
    handleReset,
    loading,
    filters,
    handleNewInquiry,
    handleViewInquiry,
    handleBackToDashboard,
  } = state

  const renderTabContent = () => {
    switch (activeTab) {
      case 'outstanding':
        return <OutstandingBalanceTab state={state} />
      case 'product':
        return <ProductDetailsTab state={state} />
      case 'contract':
        return <ContractDetailsTab state={state} />
      case 'payments':
        return <PaymentListTab state={state} />
      case 'buyer':
        return <BuyerDetailsTab state={state} />
      case 'guarantor':
        return <GuarantorDetailsTab state={state} />
      case 'status-change':
        return <StatusChangeTab state={state} />
      case 'other-debtor':
        return <OtherDebtorTab state={state} />
      case 'collection':
        return <CollectionTab state={state} />
      case 'legal':
        return <LegalTab state={state} />
      case 'suspension':
        return <SuspensionTab state={state} />
      default:
        return <PlaceholderTab tabId={activeTab} />
    }
  }

  if (viewMode === 'dashboard') {
    return (
      <OutstandingContractDashboard
        onNewInquiry={handleNewInquiry}
        onViewInquiry={handleViewInquiry}
      />
    )
  }

  const docNo = filters.contract_no || filters.customer_id || '—'

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <StepFormLayout
        tools={
          <OutstandingContractToolsButtons
            onSearch={() => void handleSearch()}
            onReset={handleReset}
            loading={loading}
          />
        }
        header={
          <SalesStickyFormHeader
            title="ยอดค้างชำระ และ รายละเอียดสัญญา"
            icon={TbFileSearch}
            onBack={handleBackToDashboard}
            onInquiry={() => void handleSearch()}
            onNew={handleReset}
            newLabel="ล้างข้อมูล"
            docNo={docNo}
            docLabel="เลขที่สัญญา / ลูกค้า"
            recorderName={
              [account?.acc_fname, account?.acc_lname].filter(Boolean).join(' ') || account?.acc_user || '—'
            }
            recordDate={new Date().toISOString().split('T')[0]}
          />
        }
      >
        <div className="flex flex-col h-full bg-white relative rounded-xl shadow-sm border border-zinc-200 overflow-hidden">
          <OutstandingContractTabs activeTab={activeTab} onTabChange={setActiveTab} />
          <div className="min-h-0">{renderTabContent()}</div>
        </div>
      </StepFormLayout>
    </div>
  )
}

export default OutstandingContractPage
