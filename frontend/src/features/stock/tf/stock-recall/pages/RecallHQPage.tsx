import { useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { Account } from '@/features/auth/types';
import RecallDashboardContainer from '../components/containers/RecallDashboardContainer';
import RecallFormContainer from '../components/containers/RecallFormContainer';

const RecallHQPage = () => {
  const location = useLocation();
  const isHistoryPath = location.pathname.endsWith('/history');

  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account
    ? account.acc_fname
      ? `${account.acc_fname} ${account.acc_lname}`
      : account.display_name || account.acc_user || 'User'
    : 'แอดมินระบบ';

  if (isHistoryPath) {
    return <RecallDashboardContainer userName={userName} />;
  }

  return <RecallFormContainer />;
};

export default RecallHQPage;
