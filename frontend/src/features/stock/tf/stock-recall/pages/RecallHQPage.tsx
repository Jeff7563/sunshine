import { useLocation } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';
import type { Account } from '@/regionAPI/auth/types';
import { getStockLoginUserDisplay } from '@/regionAPI/st/st_excel_utils/utils/loginUser';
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
