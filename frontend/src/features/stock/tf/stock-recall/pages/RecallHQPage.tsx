import { useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { Account } from '@/features/auth/types';
import { getStockLoginUserDisplay } from '@/features/stock/utils/loginUser';
import RecallFormContainer from '../components/containers/RecallFormContainer';
import RecallDashboardContainer from '../components/containers/RecallDashboardContainer';

const RecallHQPage = () => {
  const location = useLocation();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = getStockLoginUserDisplay(account);
  const isHistoryPath = location.pathname.endsWith('/history');

  if (isHistoryPath) {
    return <RecallDashboardContainer userName={userName} />;
  }

  return <RecallFormContainer />;
};

export default RecallHQPage;
