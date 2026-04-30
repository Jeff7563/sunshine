import { INITIAL_DOCUMENT_CODES } from '../mocks/documentCodes.mocks';
import type { DocumentCode, DocumentCodesByTab, TabId } from '../types';
import { normalizeDocumentCode } from '../utils/validation';

const STORAGE_KEY = 'setup-number-document-codes';

const cloneDocumentCodesByTab = (source: DocumentCodesByTab): DocumentCodesByTab =>
	(Object.keys(source) as TabId[]).reduce((acc, tabId) => {
		acc[tabId] = source[tabId].map((item) => ({ ...item }));
		return acc;
	}, {} as DocumentCodesByTab);

const toNormalizedCodes = (items: unknown[]): DocumentCode[] =>
	items
		.map((raw) => {
			if (!raw || typeof raw !== 'object') {
				return null;
			}

			const item = raw as Record<string, unknown>;
			if (
				typeof item.id !== 'number' ||
				typeof item.label !== 'string' ||
				typeof item.code !== 'string' ||
				typeof item.run !== 'boolean'
			) {
				return null;
			}

			return {
				id: item.id,
				label: item.label,
				code: normalizeDocumentCode(item.code),
				run: item.run,
			} satisfies DocumentCode;
		})
		.filter((item): item is DocumentCode => item !== null);

const readStoredRecord = (): Record<string, unknown> => {
	if (typeof window === 'undefined') {
		return {};
	}

	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) {
			return {};
		}

		const parsed: unknown = JSON.parse(raw);
		if (!parsed || typeof parsed !== 'object') {
			return {};
		}

		return parsed as Record<string, unknown>;
	} catch {
		return {};
	}
};

export const numberApi = {
	getAllByTab: async (): Promise<DocumentCodesByTab> => {
		const merged = cloneDocumentCodesByTab(INITIAL_DOCUMENT_CODES);
		const storedRecord = readStoredRecord();

		for (const tabId of Object.keys(merged) as TabId[]) {
			const rawItems = storedRecord[tabId];
			if (!Array.isArray(rawItems)) {
				continue;
			}

			const normalized = toNormalizedCodes(rawItems);
			if (normalized.length > 0) {
				merged[tabId] = normalized;
			}
		}

		return merged;
	},

	saveTab: async (tabId: TabId, items: DocumentCode[]): Promise<void> => {
		if (typeof window === 'undefined') {
			throw new Error('Cannot save data in this environment');
		}

		const stored = readStoredRecord();
		const nextStored = {
			...stored,
			[tabId]: items.map((item) => ({
				...item,
				code: normalizeDocumentCode(item.code),
			})),
		};

		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStored));
	},

	clearAll: async (): Promise<void> => {
		if (typeof window === 'undefined') {
			return;
		}

		window.localStorage.removeItem(STORAGE_KEY);
	},
};

export default numberApi;
