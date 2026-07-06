<<<<<<< HEAD
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
=======
import { usePresence } from '@/regionAPI/presence/hook';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/alerts/sweetalert';
import { showVehicleConfirmAlert } from '@/utils/alerts/vehicleConfirmAlert';
import { createAuditEntry } from '@/utils/audit/auditLogger';
import { useStockRecall } from '@/regionAPI/st/st_stock_recall/hook';
import { useSetupBranch as useStockBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useDocumentGenerator } from '@/regionAPI/doc/doc_number_setup/useDocumentGenerator';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import type { Account } from '@/regionAPI/auth/types';
import type { RecallVehicle, RecallFormData, RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';
import type { SalesDashboardFilters } from '@/regionAPI/sl/sl_sales_dashboard/types';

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

>>>>>>> 325268542028388a45bd161dc6366ddb606880b2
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
