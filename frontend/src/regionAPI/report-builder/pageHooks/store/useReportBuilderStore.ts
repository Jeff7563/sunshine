import { create } from 'zustand';
import {
  DEFAULT_REPORT_SETTINGS,
  REPORT_PAGE_PRESETS,
  type ReportDocumentSchema,
  type ReportElement,
  type ReportGuides,
  type ReportImageElement,
  type ReportLayer,
  type ReportPageOrientation,
  type ReportPresetPageFormat,
  type ReportRectElement,
  type ReportTableElement,
  type ReportTextElement,
  type ReportWorkspacePage,
  type ReportWorkspaceSchema,
} from '@/regionAPI/report-builder/types/schema';

type GuideAxis = 'vertical' | 'horizontal';
type AlignMode = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
type DistributeMode = 'horizontal' | 'vertical';

interface HistorySnapshot {
  pages: ReportWorkspacePage[];
  activePageId: string;
  selectedElementId: string | null;
  selectedLayerId: string | null;
}

interface ReportBuilderState {
  pages: ReportWorkspacePage[];
  activePageId: string;
  selectedElementId: string | null;
  selectedLayerId: string | null;
  gridEnabled: boolean;
  snapToGrid: boolean;
  showRulers: boolean;
  showGuides: boolean;
  gridSize: number;
  snapThreshold: number;
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  addPage: () => void;
  duplicatePage: (pageId?: string) => void;
  removePage: (pageId: string) => void;
  movePage: (pageId: string, direction: 'up' | 'down') => void;
  renamePage: (pageId: string, name: string) => void;
  setActivePageId: (pageId: string) => void;
  addRect: () => void;
  addText: (initialText?: string) => void;
  addImage: (src: string) => void;
  addTable: (rows?: number, columns?: number) => void;
  setSelectedElementId: (elementId: string | null) => void;
  setSelectedLayerId: (layerId: string | null) => void;
  updateElement: (elementId: string, patch: Partial<ReportElement>) => void;
  updateSelectedElement: (patch: Partial<ReportElement>) => void;
  duplicateSelectedElement: () => void;
  removeSelectedElement: () => void;
  selectElementLayer: () => void;
  addLayer: () => void;
  removeLayer: (layerId: string) => void;
  toggleLayerVisibility: (layerId: string) => void;
  toggleLayerLock: (layerId: string) => void;
  moveLayer: (layerId: string, direction: 'up' | 'down') => void;
  setPageLayout: (format: ReportPresetPageFormat, orientation: ReportPageOrientation) => void;
  setCustomPageSize: (width: number, height: number) => void;
  alignElementsInSelectedLayer: (mode: AlignMode) => void;
  distributeElementsInSelectedLayer: (mode: DistributeMode) => void;
  addGuide: (axis: GuideAxis, value: number) => void;
  removeGuide: (axis: GuideAxis, value: number) => void;
  generateColumnGuides: (columns: number, margin: number, gutter: number) => void;
  clearGuides: () => void;
  setGridEnabled: (value: boolean) => void;
  setSnapToGrid: (value: boolean) => void;
  setShowRulers: (value: boolean) => void;
  setShowGuides: (value: boolean) => void;
  setGridSize: (value: number) => void;
  setSnapThreshold: (value: number) => void;
  undo: () => void;
  redo: () => void;
  resetDocument: () => void;
  importWorkspace: (workspace: ReportWorkspaceSchema) => void;
  exportWorkspace: () => ReportWorkspaceSchema;
  exportPagesForPdf: () => ReportDocumentSchema[];
}

const HISTORY_LIMIT = 150;

const createId = (prefix: string): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const defaultLayers = (): ReportLayer[] => [
  {
    id: 'layer-base',
    name: 'Layer 1',
    order: 0,
    visible: true,
    locked: false,
  },
];

const emptyGuides = (): ReportGuides => ({ vertical: [], horizontal: [] });

const createDefaultSchema = (): ReportDocumentSchema => ({
  version: 1,
  settings: DEFAULT_REPORT_SETTINGS,
  layers: defaultLayers(),
  elements: [],
  guides: emptyGuides(),
});

const createDefaultPage = (index: number): ReportWorkspacePage => ({
  id: createId('page'),
  name: `Page ${index}`,
  schema: createDefaultSchema(),
});

const clamp = (value: number, min: number, max: number): number => {
  return Math.min(max, Math.max(min, value));
};

const estimateTextBoxSize = (
  text: string,
  fontSize: number,
  fontFamily: string,
  lineHeight: number,
  padding: number,
): { width: number; height: number } => {
  const normalizedLines = text.replace(/\r/g, '').split('\n');
  const lines = normalizedLines.length > 0 ? normalizedLines : [''];
  const fallbackWidth = Math.max(...lines.map((line) => Math.max(1, line.length) * fontSize * 0.56));

  let measuredWidth = fallbackWidth;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (context) {
      context.font = `${fontSize}px ${fontFamily}`;
      measuredWidth = Math.max(
        ...lines.map((line) => context.measureText(line.length > 0 ? line : ' ').width),
      );
    }
  }

  const nextWidth = Math.max(24, Math.ceil(measuredWidth + padding * 2 + 2));
  const linePixelHeight = Math.max(fontSize + 2, fontSize * lineHeight);
  const nextHeight = Math.max(24, Math.ceil(lines.length * linePixelHeight + padding * 2));

  return {
    width: nextWidth,
    height: nextHeight,
  };
};

const getActivePage = (state: Pick<ReportBuilderState, 'pages' | 'activePageId'>): ReportWorkspacePage => {
  return state.pages.find((page) => page.id === state.activePageId) ?? state.pages[0] ?? createDefaultPage(1);
};

const cloneSnapshot = (
  state: Pick<ReportBuilderState, 'pages' | 'activePageId' | 'selectedElementId' | 'selectedLayerId'>,
): HistorySnapshot => ({
  pages: structuredClone(state.pages),
  activePageId: state.activePageId,
  selectedElementId: state.selectedElementId,
  selectedLayerId: state.selectedLayerId,
});

const withHistoryCommit = (
  set: (partial: Partial<ReportBuilderState> | ((state: ReportBuilderState) => Partial<ReportBuilderState>)) => void,
  get: () => ReportBuilderState,
  recipe: (state: ReportBuilderState) => Partial<ReportBuilderState>,
): void => {
  const current = get();
  const snapshot = cloneSnapshot(current);

  set((state) => {
    const patch = recipe(state);
    return {
      ...patch,
      past: [...state.past, snapshot].slice(-HISTORY_LIMIT),
      future: [],
    };
  });
};

const updateActivePage = (
  state: ReportBuilderState,
  updater: (page: ReportWorkspacePage) => ReportWorkspacePage,
): ReportWorkspacePage[] => {
  return state.pages.map((page) => {
    if (page.id !== state.activePageId) {
      return page;
    }
    return updater(page);
  });
};

const appendElementAndSelect = (
  state: ReportBuilderState,
  element: ReportElement,
): Pick<ReportBuilderState, 'pages' | 'selectedElementId'> => ({
  pages: updateActivePage(state, (page) => ({
    ...page,
    schema: {
      ...page.schema,
      elements: [...page.schema.elements, element],
    },
  })),
  selectedElementId: element.id,
});

const normalizeElementsWithinPage = (schema: ReportDocumentSchema): ReportDocumentSchema => {
  const width = schema.settings.width;
  const height = schema.settings.height;

  const nextElements = schema.elements.map((element) => {
    const maxX = Math.max(0, width - element.width);
    const maxY = Math.max(0, height - element.height);
    return {
      ...element,
      x: clamp(element.x, 0, maxX),
      y: clamp(element.y, 0, maxY),
    };
  });

  return {
    ...schema,
    elements: nextElements,
    guides: {
      vertical: schema.guides.vertical.filter((guide) => guide >= 0 && guide <= width),
      horizontal: schema.guides.horizontal.filter((guide) => guide >= 0 && guide <= height),
    },
  };
};

export const useReportBuilderStore = create<ReportBuilderState>((set, get) => {
  const initialPage = createDefaultPage(1);

  return {
    pages: [initialPage],
    activePageId: initialPage.id,
    selectedElementId: null,
    selectedLayerId: initialPage.schema.layers[0]?.id ?? 'layer-base',
    gridEnabled: true,
    snapToGrid: true,
    showRulers: true,
    showGuides: true,
    gridSize: 12,
    snapThreshold: 6,
    past: [],
    future: [],

    addPage: () => {
      withHistoryCommit(set, get, (state) => {
        const nextPage = createDefaultPage(state.pages.length + 1);
        return {
          pages: [...state.pages, nextPage],
          activePageId: nextPage.id,
          selectedElementId: null,
          selectedLayerId: nextPage.schema.layers[0]?.id ?? 'layer-base',
        };
      });
    },

    duplicatePage: (pageId) => {
      withHistoryCommit(set, get, (state) => {
        const targetId = pageId ?? state.activePageId;
        const index = state.pages.findIndex((page) => page.id === targetId);
        if (index < 0) {
          return {};
        }

        const source = state.pages[index];
        if (!source) {
          return {};
        }
        const duplicated: ReportWorkspacePage = {
          id: createId('page'),
          name: `${source.name} Copy`,
          schema: structuredClone(source.schema),
        };

        const nextPages = [...state.pages];
        nextPages.splice(index + 1, 0, duplicated);

        return {
          pages: nextPages,
          activePageId: duplicated.id,
          selectedElementId: null,
          selectedLayerId: duplicated.schema.layers[0]?.id ?? null,
        };
      });
    },

    removePage: (pageId) => {
      withHistoryCommit(set, get, (state) => {
        if (state.pages.length <= 1) {
          return {};
        }

        const index = state.pages.findIndex((page) => page.id === pageId);
        if (index < 0) {
          return {};
        }

        const nextPages = state.pages.filter((page) => page.id !== pageId);
        const fallbackIndex = Math.max(0, index - 1);
        const nextActive = nextPages[fallbackIndex] ?? nextPages[0];
        if (!nextActive) {
          return {};
        }

        return {
          pages: nextPages,
          activePageId: state.activePageId === pageId ? nextActive.id : state.activePageId,
          selectedElementId: null,
          selectedLayerId: nextActive.schema.layers[0]?.id ?? null,
        };
      });
    },

    movePage: (pageId, direction) => {
      withHistoryCommit(set, get, (state) => {
        const pages = [...state.pages];
        const index = pages.findIndex((page) => page.id === pageId);
        if (index < 0) {
          return {};
        }

        const nextIndex = direction === 'up' ? index - 1 : index + 1;
        if (nextIndex < 0 || nextIndex >= pages.length) {
          return {};
        }

        const currentPage = pages[index];
        const targetPage = pages[nextIndex];
        if (!currentPage || !targetPage) {
          return {};
        }
        pages[index] = targetPage;
        pages[nextIndex] = currentPage;
        return { pages };
      });
    },

    renamePage: (pageId, name) => {
      set((state) => ({
        pages: state.pages.map((page) => {
          if (page.id !== pageId) {
            return page;
          }
          return { ...page, name: name.trim() || page.name };
        }),
      }));
    },

    setActivePageId: (pageId) => {
      set((state) => {
        const page = state.pages.find((item) => item.id === pageId);
        if (!page) {
          return {};
        }
        return {
          activePageId: pageId,
          selectedElementId: null,
          selectedLayerId: page.schema.layers[0]?.id ?? null,
        };
      });
    },

    addRect: () => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const targetLayerId = state.selectedLayerId ?? activePage.schema.layers[0]?.id ?? 'layer-base';

        const rect: ReportRectElement = {
          id: createId('rect'),
          type: 'rect',
          layerId: targetLayerId,
          x: 80,
          y: 80,
          width: 240,
          height: 120,
          rotation: 0,
          fill: '#d9ecff',
          stroke: '#1d5fa7',
          strokeWidth: 1,
        };

        return appendElementAndSelect(state, rect);
      });
    },

    addText: (initialText) => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const targetLayerId = state.selectedLayerId ?? activePage.schema.layers[0]?.id ?? 'layer-base';
        const normalizedText = typeof initialText === 'string' && initialText.trim() ? initialText.trim() : 'New text element';
        const fontSize = 24;
        const fontFamily = 'Tahoma';
        const padding = 0;
        const lineHeight = 1.3;
        const autoSize = estimateTextBoxSize(
          normalizedText,
          fontSize,
          fontFamily,
          lineHeight,
          padding,
        );

        const text: ReportTextElement = {
          id: createId('text'),
          type: 'text',
          layerId: targetLayerId,
          x: 120,
          y: 140,
          width: autoSize.width,
          height: autoSize.height,
          rotation: 0,
          text: normalizedText,
          fontSize,
          fontFamily,
          color: '#1a1a1a',
          bold: false,
          italic: false,
          underline: false,
          listType: 'none',
          indentLevel: 0,
          showParagraphMarks: false,
          textAlign: 'left',
          verticalAlign: 'top',
          padding,
          lineHeight,
          letterSpacing: 0,
        };

        return appendElementAndSelect(state, text);
      });
    },

    addImage: (src) => {
      const normalizedSrc = src.trim();
      if (!normalizedSrc) {
        return;
      }

      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const targetLayerId = state.selectedLayerId ?? activePage.schema.layers[0]?.id ?? 'layer-base';

        const image: ReportImageElement = {
          id: createId('image'),
          type: 'image',
          layerId: targetLayerId,
          x: 100,
          y: 100,
          width: 180,
          height: 120,
          rotation: 0,
          src: normalizedSrc,
          fit: 'fill',
        };

        return appendElementAndSelect(state, image);
      });
    },

    addTable: (rows = 4, columns = 4) => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const targetLayerId = state.selectedLayerId ?? activePage.schema.layers[0]?.id ?? 'layer-base';
        const safeRows = Math.max(1, Math.round(rows));
        const safeColumns = Math.max(1, Math.round(columns));
        const cellData = Array.from({ length: safeRows }, () => (
          Array.from({ length: safeColumns }, () => '')
        ));

        const table: ReportTableElement = {
          id: createId('table'),
          type: 'table',
          layerId: targetLayerId,
          x: 120,
          y: 220,
          width: 420,
          height: 180,
          rotation: 0,
          borderPreset: 'all',
          borderLineStyle: 'solid',
          borderMode: 'full',
          strongHorizontalRules: [],
          strongRuleWidth: 2,
          rowTypes: {},
          repeatHeaderOnPrint: true,
          rows: safeRows,
          columns: safeColumns,
          cellData,
          showHeader: false,
          stroke: '#2d4a74',
          strokeWidth: 1,
          headerFill: '#e8f1ff',
          cellFill: '#ffffff',
          fontSize: 12,
          fontFamily: 'Tahoma',
          color: '#1a1a1a',
          bold: false,
          italic: false,
          underline: false,
        };

        return appendElementAndSelect(state, table);
      });
    },

    setSelectedElementId: (elementId) => {
      set({ selectedElementId: elementId });
    },

    setSelectedLayerId: (layerId) => {
      set({ selectedLayerId: layerId });
    },

    updateElement: (elementId, patch) => {
      withHistoryCommit(set, get, (state) => ({
        pages: updateActivePage(state, (page) => ({
          ...page,
          schema: {
            ...page.schema,
            elements: page.schema.elements.map((element) => {
              if (element.id !== elementId) {
                return element;
              }
              return { ...element, ...patch } as ReportElement;
            }),
          },
        })),
      }));
    },

    updateSelectedElement: (patch) => {
      const selectedId = get().selectedElementId;
      if (!selectedId) {
        return;
      }
      get().updateElement(selectedId, patch);
    },

    duplicateSelectedElement: () => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const selectedId = state.selectedElementId;
        if (!selectedId) {
          return {};
        }

        const original = activePage.schema.elements.find((element) => element.id === selectedId);
        if (!original) {
          return {};
        }

        const duplicated: ReportElement = {
          ...structuredClone(original),
          id: createId(original.type),
          x: original.x + 20,
          y: original.y + 20,
        };

        return appendElementAndSelect(state, duplicated);
      });
    },

    removeSelectedElement: () => {
      withHistoryCommit(set, get, (state) => {
        const selectedId = state.selectedElementId;
        if (!selectedId) {
          return {};
        }

        return {
          pages: updateActivePage(state, (page) => ({
            ...page,
            schema: {
              ...page.schema,
              elements: page.schema.elements.filter((element) => element.id !== selectedId),
            },
          })),
          selectedElementId: null,
        };
      });
    },

    selectElementLayer: () => {
      const state = get();
      const activePage = getActivePage(state);
      const selectedId = state.selectedElementId;
      if (!selectedId) {
        return;
      }
      const element = activePage.schema.elements.find((item) => item.id === selectedId);
      if (!element) {
        return;
      }
      set({ selectedLayerId: element.layerId });
    },

    addLayer: () => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const newOrder = activePage.schema.layers.length;
        const newLayer: ReportLayer = {
          id: createId('layer'),
          name: `Layer ${newOrder + 1}`,
          order: newOrder,
          visible: true,
          locked: false,
        };

        return {
          pages: updateActivePage(state, (page) => ({
            ...page,
            schema: {
              ...page.schema,
              layers: [...page.schema.layers, newLayer],
            },
          })),
          selectedLayerId: newLayer.id,
        };
      });
    },

    removeLayer: (layerId) => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const sortedLayers = [...activePage.schema.layers].sort((a, b) => a.order - b.order);

        if (sortedLayers.length <= 1) {
          return {};
        }

        const index = sortedLayers.findIndex((layer) => layer.id === layerId);
        if (index < 0) {
          return {};
        }

        const fallbackLayer = sortedLayers[index - 1] ?? sortedLayers[index + 1];
        if (!fallbackLayer) {
          return {};
        }

        const remaining = sortedLayers
          .filter((layer) => layer.id !== layerId)
          .map((layer, order) => ({ ...layer, order }));

        return {
          pages: updateActivePage(state, (page) => ({
            ...page,
            schema: {
              ...page.schema,
              layers: remaining,
              elements: page.schema.elements.map((element) => {
                if (element.layerId !== layerId) {
                  return element;
                }
                return { ...element, layerId: fallbackLayer.id };
              }),
            },
          })),
          selectedLayerId: state.selectedLayerId === layerId ? fallbackLayer.id : state.selectedLayerId,
        };
      });
    },

    toggleLayerVisibility: (layerId) => {
      withHistoryCommit(set, get, (state) => ({
        pages: updateActivePage(state, (page) => ({
          ...page,
          schema: {
            ...page.schema,
            layers: page.schema.layers.map((layer) => {
              if (layer.id !== layerId) {
                return layer;
              }
              return { ...layer, visible: !layer.visible };
            }),
          },
        })),
      }));
    },

    toggleLayerLock: (layerId) => {
      withHistoryCommit(set, get, (state) => ({
        pages: updateActivePage(state, (page) => ({
          ...page,
          schema: {
            ...page.schema,
            layers: page.schema.layers.map((layer) => {
              if (layer.id !== layerId) {
                return layer;
              }
              return { ...layer, locked: !layer.locked };
            }),
          },
        })),
      }));
    },

    moveLayer: (layerId, direction) => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const sortedLayers = [...activePage.schema.layers].sort((a, b) => a.order - b.order);
        const index = sortedLayers.findIndex((layer) => layer.id === layerId);
        if (index < 0) {
          return {};
        }

        const nextIndex = direction === 'up' ? index + 1 : index - 1;
        if (nextIndex < 0 || nextIndex >= sortedLayers.length) {
          return {};
        }

        const currentLayer = sortedLayers[index];
        const targetLayer = sortedLayers[nextIndex];
        if (!currentLayer || !targetLayer) {
          return {};
        }
        sortedLayers[index] = targetLayer;
        sortedLayers[nextIndex] = currentLayer;
        const normalized = sortedLayers.map((layer, idx) => ({ ...layer, order: idx }));

        return {
          pages: updateActivePage(state, (page) => ({
            ...page,
            schema: {
              ...page.schema,
              layers: normalized,
            },
          })),
        };
      });
    },

    setPageLayout: (format, orientation) => {
      withHistoryCommit(set, get, (state) => {
        const next = REPORT_PAGE_PRESETS[format][orientation];
        return {
          pages: updateActivePage(state, (page) => ({
            ...page,
            schema: normalizeElementsWithinPage({
              ...page.schema,
              settings: {
                ...page.schema.settings,
                format,
                orientation,
                width: next.width,
                height: next.height,
              },
            }),
          })),
        };
      });
    },

    setCustomPageSize: (width, height) => {
      if (!Number.isFinite(width) || !Number.isFinite(height)) {
        return;
      }

      const normalizedWidth = Math.max(100, Math.round(width));
      const normalizedHeight = Math.max(100, Math.round(height));
      const orientation: ReportPageOrientation = normalizedWidth >= normalizedHeight ? 'landscape' : 'portrait';

      withHistoryCommit(set, get, (state) => ({
        pages: updateActivePage(state, (page) => ({
          ...page,
          schema: normalizeElementsWithinPage({
            ...page.schema,
            settings: {
              ...page.schema.settings,
              format: 'Custom',
              orientation,
              width: normalizedWidth,
              height: normalizedHeight,
            },
          }),
        })),
      }));
    },

    alignElementsInSelectedLayer: (mode) => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const targetLayerId = state.selectedLayerId ?? activePage.schema.layers[0]?.id;
        if (!targetLayerId) {
          return {};
        }

        const targetLayer = activePage.schema.layers.find((layer) => layer.id === targetLayerId);
        if (!targetLayer || targetLayer.locked) {
          return {};
        }

        const elements = activePage.schema.elements.filter((element) => element.layerId === targetLayerId);
        if (elements.length <= 1) {
          const selected = state.selectedElementId
            ? activePage.schema.elements.find((element) => element.id === state.selectedElementId)
            : null;
          if (!selected || selected.layerId !== targetLayerId) {
            return {};
          }

          const pageWidth = activePage.schema.settings.width;
          const pageHeight = activePage.schema.settings.height;
          const nextSelected = (() => {
            if (mode === 'left') {
              return { ...selected, x: 0 };
            }
            if (mode === 'center') {
              return { ...selected, x: Math.max(0, (pageWidth - selected.width) / 2) };
            }
            if (mode === 'right') {
              return { ...selected, x: Math.max(0, pageWidth - selected.width) };
            }
            if (mode === 'top') {
              return { ...selected, y: 0 };
            }
            if (mode === 'middle') {
              return { ...selected, y: Math.max(0, (pageHeight - selected.height) / 2) };
            }
            return { ...selected, y: Math.max(0, pageHeight - selected.height) };
          })();

          return {
            pages: updateActivePage(state, (page) => ({
              ...page,
              schema: {
                ...page.schema,
                elements: page.schema.elements.map((element) => (
                  element.id === nextSelected.id ? nextSelected : element
                )),
              },
            })),
          };
        }

        const minX = Math.min(...elements.map((item) => item.x));
        const minY = Math.min(...elements.map((item) => item.y));
        const maxX = Math.max(...elements.map((item) => item.x + item.width));
        const maxY = Math.max(...elements.map((item) => item.y + item.height));
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        const aligned = activePage.schema.elements.map((element) => {
          if (element.layerId !== targetLayerId) {
            return element;
          }

          if (mode === 'left') {
            return { ...element, x: minX };
          }
          if (mode === 'center') {
            return { ...element, x: centerX - element.width / 2 };
          }
          if (mode === 'right') {
            return { ...element, x: maxX - element.width };
          }
          if (mode === 'top') {
            return { ...element, y: minY };
          }
          if (mode === 'middle') {
            return { ...element, y: centerY - element.height / 2 };
          }
          return { ...element, y: maxY - element.height };
        });

        return {
          pages: updateActivePage(state, (page) => ({
            ...page,
            schema: {
              ...page.schema,
              elements: aligned,
            },
          })),
        };
      });
    },

    distributeElementsInSelectedLayer: (mode) => {
      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const targetLayerId = state.selectedLayerId ?? activePage.schema.layers[0]?.id;
        if (!targetLayerId) {
          return {};
        }

        const source = activePage.schema.elements.filter((element) => element.layerId === targetLayerId);
        if (source.length <= 2) {
          return {};
        }

        const sorted = [...source].sort((a, b) => (mode === 'horizontal' ? a.x - b.x : a.y - b.y));
        const first = sorted[0];
        const last = sorted[sorted.length - 1];
        if (!first || !last) {
          return {};
        }

        const nextMap = new Map<string, ReportElement>();

        if (mode === 'horizontal') {
          const totalWidth = sorted.reduce((sum, item) => sum + item.width, 0);
          const span = (last.x + last.width) - first.x;
          const gap = (span - totalWidth) / (sorted.length - 1);
          let cursor = first.x;

          sorted.forEach((item) => {
            nextMap.set(item.id, { ...item, x: cursor });
            cursor += item.width + gap;
          });
        } else {
          const totalHeight = sorted.reduce((sum, item) => sum + item.height, 0);
          const span = (last.y + last.height) - first.y;
          const gap = (span - totalHeight) / (sorted.length - 1);
          let cursor = first.y;

          sorted.forEach((item) => {
            nextMap.set(item.id, { ...item, y: cursor });
            cursor += item.height + gap;
          });
        }

        return {
          pages: updateActivePage(state, (page) => ({
            ...page,
            schema: {
              ...page.schema,
              elements: page.schema.elements.map((element) => nextMap.get(element.id) ?? element),
            },
          })),
        };
      });
    },

    addGuide: (axis, value) => {
      if (!Number.isFinite(value)) {
        return;
      }

      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const max = axis === 'vertical' ? activePage.schema.settings.width : activePage.schema.settings.height;
        const normalized = clamp(Math.round(value), 0, max);

        return {
          pages: updateActivePage(state, (page) => {
            const nextValues = [...page.schema.guides[axis], normalized]
              .filter((guide, index, arr) => arr.indexOf(guide) === index)
              .sort((a, b) => a - b);

            return {
              ...page,
              schema: {
                ...page.schema,
                guides: {
                  ...page.schema.guides,
                  [axis]: nextValues,
                },
              },
            };
          }),
        };
      });
    },

    removeGuide: (axis, value) => {
      withHistoryCommit(set, get, (state) => ({
        pages: updateActivePage(state, (page) => ({
          ...page,
          schema: {
            ...page.schema,
            guides: {
              ...page.schema.guides,
              [axis]: page.schema.guides[axis].filter((guide) => guide !== value),
            },
          },
        })),
      }));
    },

    generateColumnGuides: (columns, margin, gutter) => {
      if (!Number.isFinite(columns) || !Number.isFinite(margin) || !Number.isFinite(gutter)) {
        return;
      }

      const safeColumns = Math.max(1, Math.floor(columns));
      const safeMargin = Math.max(0, Math.round(margin));
      const safeGutter = Math.max(0, Math.round(gutter));

      withHistoryCommit(set, get, (state) => {
        const activePage = getActivePage(state);
        const pageWidth = activePage.schema.settings.width;
        const usable = pageWidth - safeMargin * 2 - safeGutter * (safeColumns - 1);

        if (usable <= 0) {
          return {};
        }

        const colWidth = usable / safeColumns;
        const vertical: number[] = [safeMargin];

        let cursor = safeMargin;
        for (let index = 0; index < safeColumns; index += 1) {
          cursor += colWidth;
          vertical.push(Math.round(cursor));
          if (index < safeColumns - 1) {
            cursor += safeGutter;
            vertical.push(Math.round(cursor));
          }
        }

        const normalizedVertical = vertical
          .filter((value, idx, arr) => value >= 0 && value <= pageWidth && arr.indexOf(value) === idx)
          .sort((a, b) => a - b);

        return {
          pages: updateActivePage(state, (page) => ({
            ...page,
            schema: {
              ...page.schema,
              guides: {
                ...page.schema.guides,
                vertical: normalizedVertical,
              },
            },
          })),
        };
      });
    },

    clearGuides: () => {
      withHistoryCommit(set, get, (state) => ({
        pages: updateActivePage(state, (page) => ({
          ...page,
          schema: {
            ...page.schema,
            guides: emptyGuides(),
          },
        })),
      }));
    },

    setGridEnabled: (value) => set({ gridEnabled: value }),
    setSnapToGrid: (value) => set({ snapToGrid: value }),
    setShowRulers: (value) => set({ showRulers: value }),
    setShowGuides: (value) => set({ showGuides: value }),
    setGridSize: (value) => {
      if (!Number.isFinite(value)) {
        return;
      }
      set({ gridSize: Math.max(4, Math.min(100, Math.round(value))) });
    },
    setSnapThreshold: (value) => {
      if (!Number.isFinite(value)) {
        return;
      }
      set({ snapThreshold: Math.max(1, Math.min(30, Math.round(value))) });
    },

    undo: () => {
      const state = get();
      const previous = state.past[state.past.length - 1];
      if (!previous) {
        return;
      }

      const current = cloneSnapshot(state);
      set({
        pages: previous.pages,
        activePageId: previous.activePageId,
        selectedElementId: previous.selectedElementId,
        selectedLayerId: previous.selectedLayerId,
        past: state.past.slice(0, -1),
        future: [current, ...state.future],
      });
    },

    redo: () => {
      const state = get();
      const next = state.future[0];
      if (!next) {
        return;
      }

      const current = cloneSnapshot(state);
      set({
        pages: next.pages,
        activePageId: next.activePageId,
        selectedElementId: next.selectedElementId,
        selectedLayerId: next.selectedLayerId,
        past: [...state.past, current].slice(-HISTORY_LIMIT),
        future: state.future.slice(1),
      });
    },

    resetDocument: () => {
      withHistoryCommit(set, get, (state) => {
        const nextPage = createDefaultPage(1);
        return {
          pages: [{ ...nextPage, id: state.activePageId, name: 'Page 1' }],
          activePageId: state.activePageId,
          selectedElementId: null,
          selectedLayerId: 'layer-base',
        };
      });
    },

    importWorkspace: (workspace) => {
      const pages = workspace.pages.length > 0
        ? workspace.pages.map((page, index) => ({
            ...page,
            id: page.id || createId('page'),
            name: page.name || `Page ${index + 1}`,
            schema: {
              ...page.schema,
              guides: page.schema.guides ?? emptyGuides(),
            },
          }))
        : [createDefaultPage(1)];

      const firstPage = pages[0];
      if (!firstPage) {
        return;
      }
      set({
        pages,
        activePageId: firstPage.id,
        selectedElementId: null,
        selectedLayerId: firstPage.schema.layers[0]?.id ?? null,
        past: [],
        future: [],
      });
    },

    exportWorkspace: () => {
      const state = get();
      return {
        version: 1,
        pages: structuredClone(state.pages),
      };
    },

    exportPagesForPdf: () => {
      const state = get();
      return state.pages.map((page) => structuredClone(page.schema));
    },
  };
});
