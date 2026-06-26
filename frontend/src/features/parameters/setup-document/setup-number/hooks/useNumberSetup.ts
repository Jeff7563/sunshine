import { useMemo, useState } from 'react';
import type { DocumentItem, FormatConfig } from '../types';
import {
  INITIAL_DOCUMENTS,
  STORAGE_KEY_DOCUMENTS,
  STORAGE_KEY_FORMAT,
  initialFormatConfig,
} from '../constants/numberSetup.constants';
import { normalizeDocumentCode } from '../utils/validation';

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
  } catch {}
};

export const useNumberSetup = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>(loadDocuments);
  const [formatConfig, setFormatConfig] = useState<FormatConfig>(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY_FORMAT);
      return stored ? { ...initialFormatConfig, ...JSON.parse(stored) } : initialFormatConfig;
    } catch {
      return initialFormatConfig;
    }
  });

  const groups = useMemo(
    () => Array.from(new Set(documents.map((d) => d.group))).filter(Boolean),
    [documents],
  );

  const addDocument = (item: Omit<DocumentItem, 'id'>): void => {
    setDocuments((prev) => {
      const next = [...prev, { ...item, id: Date.now(), code: normalizeDocumentCode(item.code) }];
      saveDocuments(next);
      return next;
    });
  };

  const updateDocument = (id: number, patch: Omit<DocumentItem, 'id'>): void => {
    setDocuments((prev) => {
      const next = prev.map((d) =>
        d.id === id ? { ...d, ...patch, code: normalizeDocumentCode(patch.code) } : d,
      );
      saveDocuments(next);
      return next;
    });
  };

  const deleteDocument = (id: number): void => {
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== id);
      saveDocuments(next);
      return next;
    });
  };

  const toggleRun = (id: number): void => {
    setDocuments((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, run: !d.run } : d));
      saveDocuments(next);
      return next;
    });
  };

  const updateCode = (id: number, code: string): void => {
    setDocuments((prev) => {
      const next = prev.map((d) =>
        d.id === id ? { ...d, code: normalizeDocumentCode(code) } : d,
      );
      saveDocuments(next);
      return next;
    });
  };

  const updateFormatConfig = <K extends keyof FormatConfig>(key: K, value: FormatConfig[K]): void => {
    setFormatConfig((prev) => {
      const next = { ...prev, [key]: value };
      try { window.localStorage.setItem(STORAGE_KEY_FORMAT, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  return {
    documents,
    groups,
    formatConfig,
    addDocument,
    updateDocument,
    deleteDocument,
    toggleRun,
    updateCode,
    updateFormatConfig,
  };
};
