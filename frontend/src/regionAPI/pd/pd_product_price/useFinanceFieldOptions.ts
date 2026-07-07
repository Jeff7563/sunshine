// RegionAPI: Hook — ตัวเลือกฟิลด์เงินผ่อน
// File: pd\pd_product_price\useFinanceFieldOptions.ts
//
// หน้าที่:
// - โหลด options %ดาวน์ / ดอกเบี้ย / จำนวนงวด จาก financeFieldOptionsAPI (Promise.allSettled)
// - ถ้า endpoint ยังไม่พร้อม คืน [] และ log warning โดยไม่ทำให้หน้าพัง
// - รวมค่าที่เลือกอยู่ในฟอร์มเข้า options ผ่าน withCurrentOption (financeSelectOptions)
//
// เชื่อมกับ:
// - API: financeFieldOptionsApi.ts
// - UI: FinancePriceSection.tsx (ฟอร์มแท็บเงินผ่อน + ส่ง options ให้ InstallmentCalculatorModal)
// - หน้า: /parameters/setup-product/price (PriceSetup)

import { useCallback, useEffect, useState } from 'react';
import {
  financeFieldOptionsAPI,
  type FinanceSelectOption,
} from './financeFieldOptionsApi';
import { withCurrentOption } from './financeSelectOptions';

export interface UseFinanceFieldOptionsResult {
  downPercentBase: FinanceSelectOption[];
  interestBase: FinanceSelectOption[];
  installmentBase: FinanceSelectOption[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  getDownPercentOptions: (current: number | null) => FinanceSelectOption[];
  getInterestOptions: (current: number | null) => FinanceSelectOption[];
  getInstallmentOptions: (
    current: number | null,
    labelFormat?: 'งวด' | 'เดือน',
  ) => FinanceSelectOption[];
}

const emptyResult: Pick<
  UseFinanceFieldOptionsResult,
  'downPercentBase' | 'interestBase' | 'installmentBase'
> = {
  downPercentBase: [],
  interestBase: [],
  installmentBase: [],
};

export const useFinanceFieldOptions = (): UseFinanceFieldOptionsResult => {
  const [options, setOptions] = useState(emptyResult);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOptions = useCallback(async () => {
    setLoading(true);
    setError(null);

    const [interestResult, downResult, installmentResult] =
      await Promise.allSettled([
        financeFieldOptionsAPI.listInterestRateOptions(),
        financeFieldOptionsAPI.listDownPercentOptions(),
        financeFieldOptionsAPI.listInstallmentMonthOptions(),
      ]);

    const interestBase =
      interestResult.status === 'fulfilled' ? interestResult.value : [];
    const downPercentBase =
      downResult.status === 'fulfilled' ? downResult.value : [];
    const installmentBase =
      installmentResult.status === 'fulfilled' ? installmentResult.value : [];

    if (interestResult.status === 'rejected') {
      console.warn('Interest rate options unavailable:', interestResult.reason);
    }
    if (downResult.status === 'rejected') {
      console.warn('Down percent options API not ready:', downResult.reason);
    }
    if (installmentResult.status === 'rejected') {
      console.warn(
        'Installment month options API not ready:',
        installmentResult.reason,
      );
    }

    const hasAny =
      interestBase.length > 0 ||
      downPercentBase.length > 0 ||
      installmentBase.length > 0;
    const allFailed =
      interestResult.status === 'rejected' &&
      downResult.status === 'rejected' &&
      installmentResult.status === 'rejected';

    if (allFailed && !hasAny) {
      setError('ไม่สามารถดึงตัวเลือกการเงินผ่อนได้');
    }

    setOptions({ downPercentBase, interestBase, installmentBase });
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchOptions();
  }, [fetchOptions]);

  const getDownPercentOptions = useCallback(
    (current: number | null) =>
      withCurrentOption(options.downPercentBase, current, (v) => `${v}%`),
    [options.downPercentBase],
  );

  const getInterestOptions = useCallback(
    (current: number | null) =>
      withCurrentOption(options.interestBase, current, (v) => `${v}%`),
    [options.interestBase],
  );

  const getInstallmentOptions = useCallback(
    (current: number | null, labelFormat: 'งวด' | 'เดือน' = 'งวด') => {
      const suffix = labelFormat === 'เดือน' ? ' เดือน' : ' งวด';
      return withCurrentOption(options.installmentBase, current, (v) => `${v}${suffix}`);
    },
    [options.installmentBase],
  );

  return {
    ...options,
    loading,
    error,
    refetch: fetchOptions,
    getDownPercentOptions,
    getInterestOptions,
    getInstallmentOptions,
  };
};
