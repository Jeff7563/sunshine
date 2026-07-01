import { useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
<<<<<<< HEAD
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { showVehicleConfirmAlert } from '@/utils/vehicleConfirmAlert.tsx';
import { createAuditEntry } from '../../../utils/auditLogger';
import { useStockRecall } from '@/regionAPI/st/st_stock_recall/hook';
import { useSetupBranch as useStockBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import type { Account } from '@/features/auth/types';
import type { RecallVehicle, RecallFormData, RecallHistoryItem } from '../types';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';

import RecallDashboardView from '../components/dashboard/RecallDashboardView';
import RecallFormView from '../components/form/RecallFormView';

const today = new Date().toISOString().split('T')[0] ?? '';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};
=======
import type { Account } from '@/features/auth/types';
import RecallDashboardContainer from '../components/containers/RecallDashboardContainer';
import RecallFormContainer from '../components/containers/RecallFormContainer';
>>>>>>> Topper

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
