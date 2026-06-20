import { useMemo, useState } from 'react';
import {
  FALLBACK_BRANCH_CODE,
  FALLBACK_DOCUMENT_CODE,
  INITIAL_DOCUMENT_CODES,
  tabs,
} from '../constants/numberSetup.constants';
import type {
  DocumentCode,
  DocumentCodesByTab,
  FormatConfig,
  Segment,
  SegmentColorClass,
  TabId,
} from '../types';
import { isValidDocumentCode, normalizeDocumentCode } from '../utils/validation';

const STORAGE_KEY = 'setup-number-document-codes';

const segmentColors: Record<'branch' | 'document' | 'year' | 'month' | 'running', SegmentColorClass> = {
  branch: 'bg-blue-100 text-blue-700 border-blue-300',
  document: 'bg-primary-100 text-primary-500 border-primary-300',
  year: 'bg-purple-100 text-purple-700 border-purple-300',
  month: 'bg-teal-100 text-teal-700 border-teal-300',
  running: 'bg-green-100 text-green-700 border-green-300',
};

const initialFormatConfig: FormatConfig = {
  branchCode: FALLBACK_BRANCH_CODE,
  separator: '-',
  yearFormat: '4',
  runningDigits: 5,
  includeMonth: true,
};

const cloneDocumentCodesByTab = (source: DocumentCodesByTab): DocumentCodesByTab =>
  (Object.keys(source) as TabId[]).reduce((acc, tabId) => {
    acc[tabId] = source[tabId].map((item) => ({ ...item }));
    return acc;
  }, {} as DocumentCodesByTab);

const cloneDocumentCodes = (source: DocumentCode[]): DocumentCode[] =>
  source.map((item) => ({ ...item }));

const isSameDocumentCodes = (left: DocumentCode[], right: DocumentCode[]): boolean => {
  if (left.length !== right.length) {
    return false;
  }

  return left.every((item, index) => {
    const rightItem = right[index];
    if (!rightItem) {
      return false;
    }

    return (
      item.id === rightItem.id &&
      item.label === rightItem.label &&
      item.code === rightItem.code &&
      item.run === rightItem.run
    );
  });
};

const getTabLabel = (tabId: TabId): string =>
  tabs.find((tab) => tab.id === tabId)?.label ?? tabId;

const getInitialDocumentCodesByTab = (): DocumentCodesByTab => {
  const fallbackData = cloneDocumentCodesByTab(INITIAL_DOCUMENT_CODES);

  if (typeof window === 'undefined') {
    return fallbackData;
  }

  try {
    const storedRaw = window.localStorage.getItem(STORAGE_KEY);
    if (!storedRaw) {
      return fallbackData;
    }

    const storedParsed: unknown = JSON.parse(storedRaw);
    if (!storedParsed || typeof storedParsed !== 'object') {
      return fallbackData;
    }

    const storedRecord = storedParsed as Record<string, unknown>;
    const mergedData = cloneDocumentCodesByTab(INITIAL_DOCUMENT_CODES);

    for (const tabId of Object.keys(mergedData) as TabId[]) {
      const storedTabItems = storedRecord[tabId];
      if (!Array.isArray(storedTabItems)) {
        continue;
      }

      const normalizedItems: DocumentCode[] = storedTabItems
        .map((raw) => {
          if (!raw || typeof raw !== 'object') {
            return null;
          }

          const rawItem = raw as Record<string, unknown>;
          if (
            typeof rawItem.id !== 'number' ||
            typeof rawItem.label !== 'string' ||
            typeof rawItem.code !== 'string' ||
            typeof rawItem.run !== 'boolean'
          ) {
            return null;
          }

          return {
            id: rawItem.id,
            label: rawItem.label,
            code: normalizeDocumentCode(rawItem.code),
            run: rawItem.run,
          };
        })
        .filter((item): item is DocumentCode => item !== null);

      if (normalizedItems.length > 0) {
        mergedData[tabId] = normalizedItems;
      }
    }

    return mergedData;
  } catch {
    return fallbackData;
  }
};

const findSameCategoryDuplicate = (
  currentTabItems: DocumentCode[],
): string[] => {
  const validCodes = currentTabItems.filter((item) => isValidDocumentCode(item.code));
  const codeCountMap = new Map<string, number>();
  const duplicates: string[] = [];

  for (const item of validCodes) {
    const normalizedCode = normalizeDocumentCode(item.code);
    const count = codeCountMap.get(normalizedCode) || 0;
    codeCountMap.set(normalizedCode, count + 1);
  }

  for (const [code, count] of codeCountMap.entries()) {
    if (count > 1 && !duplicates.includes(code)) {
      duplicates.push(code);
    }
  }

  return duplicates;
};

const findCrossCategoryDuplicate = (
  currentTab: TabId,
  currentTabItems: DocumentCode[],
  codesByTab: DocumentCodesByTab,
): string[] => {
  const currentTabCodes = new Set(
    currentTabItems
      .map((item) => normalizeDocumentCode(item.code))
      .filter((code) => isValidDocumentCode(code)),
  );

  const duplicates: string[] = [];

  for (const tabId of Object.keys(codesByTab) as TabId[]) {
    if (tabId === currentTab) {
      continue;
    }

    for (const item of codesByTab[tabId]) {
      const normalizedCode = normalizeDocumentCode(item.code);
      if (
        isValidDocumentCode(normalizedCode) &&
        currentTabCodes.has(normalizedCode) &&
        !duplicates.includes(`${normalizedCode}(${getTabLabel(tabId)})`)
      ) {
        duplicates.push(`${normalizedCode}(${getTabLabel(tabId)})`);
      }
    }
  }

  return duplicates;
};

export const useNumberSetup = () => {
  const [activeTab, setActiveTabState] = useState<TabId>('tax');
  const [savedDocumentCodesByTab, setSavedDocumentCodesByTab] =
    useState<DocumentCodesByTab>(() => getInitialDocumentCodesByTab());
  const [activeDraftDocumentCodes, setActiveDraftDocumentCodes] = useState<DocumentCode[]>(() =>
    cloneDocumentCodes(getInitialDocumentCodesByTab().tax),
  );
  const [formatConfig, setFormatConfig] = useState<FormatConfig>(() => {
    try {
      const stored = window.localStorage.getItem('setup-number-format-config');
      return stored ? { ...initialFormatConfig, ...JSON.parse(stored) } : initialFormatConfig;
    } catch {
      return initialFormatConfig;
    }
  });

  const setActiveTab = (nextTab: TabId): void => {
    setActiveTabState(nextTab);
    setActiveDraftDocumentCodes(cloneDocumentCodes(savedDocumentCodesByTab[nextTab]));
  };

  const activeTabLabel = useMemo(
    () => tabs.find((tab) => tab.id === activeTab)?.label ?? '',
    [activeTab],
  );

  const activeDocumentCodes = useMemo(
    (): DocumentCode[] => activeDraftDocumentCodes,
    [activeDraftDocumentCodes],
  );

  const hasUnsavedChanges = useMemo(
    () => !isSameDocumentCodes(activeDraftDocumentCodes, savedDocumentCodesByTab[activeTab]),
    [activeDraftDocumentCodes, savedDocumentCodesByTab, activeTab],
  );

  const handleCodeChange = (id: number, newCode: string): void => {
    const normalizedCode = normalizeDocumentCode(newCode);

    setActiveDraftDocumentCodes((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, code: normalizedCode } : item,
      ),
    );
  };

  const toggleRun = (id: number): void => {
    setActiveDraftDocumentCodes((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, run: !item.run } : item,
      ),
    );
  };

  const updateFormatConfig = <K extends keyof FormatConfig>(
    key: K,
    value: FormatConfig[K],
  ): void => {
    setFormatConfig((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem('setup-number-format-config', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const getValidationMessage = (): string | null => {
    if (formatConfig.branchCode.trim().length === 0) {
      return 'กรุณากรอกรหัสสาขา';
    }

    const hasInvalidCode = activeDocumentCodes.some(
      (item) => !isValidDocumentCode(item.code),
    );

    if (hasInvalidCode) {
      return `กรุณากรอกรหัสเอกสารของหมวด ${activeTabLabel} ให้ครบ 2 ตัวอักษรภาษาอังกฤษ (A-Z)`;
    }

    const sameCategoryDuplicates = findSameCategoryDuplicate(activeDocumentCodes);
    if (sameCategoryDuplicates.length > 0) {
      return `รหัสเอกสาร ${sameCategoryDuplicates.join(', ')} ซ้ำกันในหมวด ${activeTabLabel} กรุณาเปลี่ยนรหัสไม่ให้ซ้ำกัน`;
    }

    const crossCategoryDuplicates = findCrossCategoryDuplicate(
      activeTab,
      activeDocumentCodes,
      savedDocumentCodesByTab,
    );
    if (crossCategoryDuplicates.length > 0) {
      return `รหัสเอกสาร ${crossCategoryDuplicates.join(', ')} ซ้ำกับหมวดอื่น กรุณาเปลี่ยนรหัสไม่ให้ซ้ำข้ามหมวด`;
    }

    return null;
  };

  const saveActiveTab = (): { ok: boolean; errorMessage?: string } => {
    if (typeof window === 'undefined') {
      return {
        ok: false,
        errorMessage: 'ไม่สามารถบันทึกข้อมูลในสภาพแวดล้อมนี้ได้',
      };
    }

    try {
      const storedRaw = window.localStorage.getItem(STORAGE_KEY);
      const storedParsed: unknown = storedRaw ? JSON.parse(storedRaw) : {};
      const storedRecord =
        storedParsed && typeof storedParsed === 'object'
          ? (storedParsed as Record<string, unknown>)
          : {};

      const nextStored = {
        ...storedRecord,
        [activeTab]: activeDocumentCodes,
      };

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStored));
      setSavedDocumentCodesByTab((prev) => ({
        ...prev,
        [activeTab]: cloneDocumentCodes(activeDocumentCodes),
      }));
      return { ok: true };
    } catch {
      return {
        ok: false,
        errorMessage: 'เกิดข้อผิดพลาดระหว่างบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง',
      };
    }
  };

  const segments = useMemo((): Segment[] => {
    const now = new Date();
    const buddhistYear = String(now.getFullYear() + 543);
    const yearDisplay =
      formatConfig.yearFormat === '4' ? buddhistYear : buddhistYear.slice(-2);
    const monthDisplay = String(now.getMonth() + 1).padStart(2, '0');
    const runningDisplay = '1'.padStart(formatConfig.runningDigits, '0');

    return [
      {
        label: 'รหัสสาขา',
        value: formatConfig.branchCode.trim() || FALLBACK_BRANCH_CODE,
        color: segmentColors.branch,
      },
      {
        label: 'รหัสเอกสาร',
        value: activeDocumentCodes[0]?.code || FALLBACK_DOCUMENT_CODE,
        color: segmentColors.document,
      },
      {
        label: `ปี (${formatConfig.yearFormat} หลัก)`,
        value: yearDisplay,
        color: segmentColors.year,
      },
      ...(formatConfig.includeMonth
        ? [
            {
              label: 'เดือน',
              value: monthDisplay,
              color: segmentColors.month,
            },
          ]
        : []),
      {
        label: `Running (${formatConfig.runningDigits} หลัก)`,
        value: runningDisplay,
        color: segmentColors.running,
      },
    ];
  }, [activeDocumentCodes, formatConfig]);

  return {
    tabs,
    activeTab,
    setActiveTab,
    activeTabLabel,
    activeDocumentCodes,
    formatConfig,
    updateFormatConfig,
    handleCodeChange,
    toggleRun,
    hasUnsavedChanges,
    getValidationMessage,
    saveActiveTab,
    segments,
  };
};
