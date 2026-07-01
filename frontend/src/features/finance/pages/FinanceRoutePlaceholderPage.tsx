import { useLocation } from 'react-router-dom'
import { FinancePlaceholderPage } from '../components/FinancePlaceholderPage'
import { FINANCE_ROUTE_TITLES } from '../config/financeRouteTitles'

const FinanceRoutePlaceholderPage = () => {
  const { pathname } = useLocation()
  const title = FINANCE_ROUTE_TITLES[pathname] ?? 'ระบบการเงิน'

  return <FinancePlaceholderPage title={title} />
}

export default FinanceRoutePlaceholderPage
