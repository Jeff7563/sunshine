import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LuFileText } from 'react-icons/lu';
import type { DocumentItem, FormatConfig, TabId, TabItem } from './types';
import {
  INITIAL_DOCUMENTS,
  STORAGE_KEY_DOCUMENTS,
  STORAGE_KEY_FORMAT,
  initialFormatConfig,
} from './constants';
import { isValidDocumentCode, normalizeDocumentCode } from './utils/validation';

const DEFAULT_TABS: TabItem[] = [
  { id: 'sales', label: 'ขาย', icon: LuFileText },
  { id: 'stock', label: 'สต็อก', icon: LuFileText },
  { id: 'tax', label: 'ภาษี', icon: LuFileText },
  { id: 'finance', label: 'การเงิน', icon: LuFileText },
];

const loadDocuments = (): DocumentItem[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_DOCUMENTS);
    if (!raw) return INITIAL_DOCUMENTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_DOCUMENTS;
    return parsed as DocumentItem[];
  } catch {
    return INITIAL_DOCUMENTS;
  }
};

const saveDocuments = (docs: DocumentItem[]): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY_DOCUMENTS, JSON.stringify(docs));
  } catch { /* ignore */ }
};

export const useNumberSetup = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>(loadDocuments);
  const [draftDocuments, setDraftDocuments] = useState<DocumentItem[]>(loadDocuments);
  const [activeTab, setActiveTab] = useState<TabId>(DEFAULT_TABS[0]!.id);
  const savedSnapshot = useRef(JSON.stringify(loadDocuments()));

  const [formatConfig, setFormatConfig] = useState<FormatConfig>(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY_FORMAT);
      return stored ? { ...initialFormatConfig, ...JSON.parse(stored) } : initialFormatConfig;
    } catch {
      return initialFormatConfig;
    }
  });

  const tabs = useMemo<TabItem[]>(() => {
    const groups = Array.from(new Set(documents.map((d) => d.group).filter(Boolean)));
    if (groups.length === 0) return DEFAULT_TABS;
    return groups.map((group) => {
      const existing = DEFAULT_TABS.find((t) => t.id === group);
      return existing ?? { id: group, label: group, icon: LuFileText };
    });
  }, [documents]);

  useEffect(() => {
    if (!tabs.some((t) => t.id === activeTab) && tabs.length > 0) {
      setActiveTab(tabs[0]!.id);
    }
  }, [tabs, activeTab]);

  const activeTabLabel = useMemo(
    () => tabs.find((t) => t.id === activeTab)?.label ?? activeTab,
    [tabs, activeTab],
  );

  const activeDocumentCodes = useMemo(
    () => draftDocuments.filter((d) => d.group === activeTab),
    [draftDocuments, activeTab],
  );

  const activeDocumentCodesAll = useMemo(
    () => draftDocuments.filter((d) => d.run),
    [draftDocuments],
  );

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draftDocuments) !== savedSnapshot.current,
    [draftDocuments],
  );

  const groups = useMemo(
    () => Array.from(new Set(documents.map((d) => d.group))).filter(Boolean),
    [documents],
  );

  const handleCodeChange = useCallback((id: number, code: string): void => {
    setDraftDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, code: normalizeDocumentCode(code) } : d)),
    );
  }, []);

  const toggleRun = useCallback((id: number): void => {
    setDraftDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, run: !d.run } : d)),
    );
  }, []);

  const getValidationMessage = useCallback((): string | null => {
    for (const doc of activeDocumentCodes) {
      if (!isValidDocumentCode(doc.code)) {
        return `รหัสเอกสาร "${doc.label || doc.code}" ไม่ถูกต้อง`;
      }
    }
    return null;
  }, [activeDocumentCodes]);

  const saveActiveTab = useCallback((): { ok: boolean; errorMessage?: string } => {
    const message = getValidationMessage();
    if (message) return { ok: false, errorMessage: message };

    const next = documents.map((saved) => {
      const draft = draftDocuments.find((d) => d.id === saved.id);
      return draft ?? saved;
    });
    const newItems = draftDocuments.filter((d) => !documents.some((s) => s.id === d.id));
    const merged = [...next, ...newItems];

    setDocuments(merged);
    setDraftDocuments(merged);
    saveDocuments(merged);
    savedSnapshot.current = JSON.stringify(merged);
    return { ok: true };
  }, [documents, draftDocuments, getValidationMessage]);

  const addDocument = (item: Omit<DocumentItem, 'id'>): void => {
    const apply = (prev: DocumentItem[]) => {
      const next = [...prev, { ...item, id: Date.now(), code: normalizeDocumentCode(item.code) }];
      saveDocuments(next);
      savedSnapshot.current = JSON.stringify(next);
      return next;
    };
    setDocuments(apply);
    setDraftDocuments(apply);
  };

  const updateDocument = (id: number, patch: Omit<DocumentItem, 'id'>): void => {
    const apply = (prev: DocumentItem[]) => {
      const next = prev.map((d) =>
        d.id === id ? { ...d, ...patch, code: normalizeDocumentCode(patch.code) } : d,
      );
      saveDocuments(next);
      savedSnapshot.current = JSON.stringify(next);
      return next;
    };
    setDocuments(apply);
    setDraftDocuments(apply);
  };

  const deleteDocument = (id: number): void => {
    const apply = (prev: DocumentItem[]) => {
      const next = prev.filter((d) => d.id !== id);
      saveDocuments(next);
      savedSnapshot.current = JSON.stringify(next);
      return next;
    };
    setDocuments(apply);
    setDraftDocuments(apply);
  };

  const updateCode = (id: number, code: string): void => {
    handleCodeChange(id, code);
  };

  const updateFormatConfig = <K extends keyof FormatConfig>(key: K, value: FormatConfig[K]): void => {
    setFormatConfig((prev) => {
      const next = { ...prev, [key]: value };
      try { window.localStorage.setItem(STORAGE_KEY_FORMAT, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  };

  return {
    documents,
    groups,
    formatConfig,
    tabs,
    activeTab,
    setActiveTab,
    activeTabLabel,
    activeDocumentCodes: activeDocumentCodesAll,
    handleCodeChange,
    toggleRun,
    hasUnsavedChanges,
    getValidationMessage,
    saveActiveTab,
    addDocument,
    updateDocument,
    deleteDocument,
    updateCode,
    updateFormatConfig,
  };
};
