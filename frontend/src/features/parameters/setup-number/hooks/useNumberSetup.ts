import { useMemo, useState } from 'react';
import {
  FALLBACK_BRANCH_CODE,
  FALLBACK_DOCUMENT_CODE,
  tabs,
} from '../constants/numberSetup.constants';
import { INITIAL_DOCUMENT_CODES } from '../mocks/documentCodes.mocks';
import type {
  DocumentCode,
  DocumentCodesByTab,
  FormatConfig,
  Segment,
  SegmentColorClass,
  TabId,
} from '../types';
import { isValidDocumentCode, normalizeDocumentCode } from '../utils/validation';

const segmentColors: Record<'branch' | 'document' | 'year' | 'month' | 'running', SegmentColorClass> = {
  branch: 'bg-blue-100 text-blue-700 border-blue-300',
  document: 'bg-orange-100 text-orangeUKH border-orange-300',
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

export const useNumberSetup = () => {
  const [activeTab, setActiveTab] = useState<TabId>('tax');
  const [documentCodesByTab, setDocumentCodesByTab] =
    useState<DocumentCodesByTab>(INITIAL_DOCUMENT_CODES);
  const [formatConfig, setFormatConfig] = useState<FormatConfig>(initialFormatConfig);

  const activeTabLabel = useMemo(
    () => tabs.find((tab) => tab.id === activeTab)?.label ?? '',
    [activeTab],
  );

  const activeDocumentCodes = useMemo(
    (): DocumentCode[] => documentCodesByTab[activeTab],
    [activeTab, documentCodesByTab],
  );

  const handleCodeChange = (id: number, newCode: string): void => {
    const normalizedCode = normalizeDocumentCode(newCode);

    setDocumentCodesByTab((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab].map((item) =>
        item.id === id ? { ...item, code: normalizedCode } : item,
      ),
    }));
  };

  const toggleRun = (id: number): void => {
    setDocumentCodesByTab((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab].map((item) =>
        item.id === id ? { ...item, run: !item.run } : item,
      ),
    }));
  };

  const updateFormatConfig = <K extends keyof FormatConfig>(
    key: K,
    value: FormatConfig[K],
  ): void => {
    setFormatConfig((prev) => ({ ...prev, [key]: value }));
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

    return null;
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
    getValidationMessage,
    segments,
  };
};
