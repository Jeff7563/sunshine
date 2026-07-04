import { useMemo } from 'react';
import { renderReportToHtml } from '../renderReportToHtml';
import type { ReportWorkspacePage } from '@/regionAPI/report-builder/types/schema';

const PX_PER_CM = 96 / 2.54;

interface UseReportBuilderPageStateOptions {
  activePageId: string;
  selectedElementId: string | null;
  selectedLayerId: string | null;
  pages: ReportWorkspacePage[];
  autoTimeTick: number;
}

export const useReportBuilderPageState = ({
  activePageId,
  selectedElementId,
  selectedLayerId,
  pages,
  autoTimeTick,
}: UseReportBuilderPageStateOptions) => {
  const activePage = useMemo(() => {
    return pages.find((page) => page.id === activePageId) ?? pages[0] ?? null;
  }, [activePageId, pages]);

  const settings = activePage?.schema.settings;
  const layers = activePage?.schema.layers ?? [];
  const elements = activePage?.schema.elements ?? [];
  const guides = activePage?.schema.guides;

  const selectedElement = useMemo(() => {
    return elements.find((element) => element.id === selectedElementId) ?? null;
  }, [elements, selectedElementId]);

  const previewHtml = useMemo(() => {
    return activePage ? renderReportToHtml(activePage.schema) : '';
  }, [activePage, autoTimeTick]);

  const orderedLayers = useMemo(() => {
    return [...layers].sort((a, b) => b.order - a.order);
  }, [layers]);

  const activePageIndex = useMemo(() => {
    if (!activePage) {
      return -1;
    }
    return pages.findIndex((page) => page.id === activePage.id);
  }, [activePage, pages]);

  const widthCm = settings ? (settings.width / PX_PER_CM).toFixed(2) : '0.00';
  const heightCm = settings ? (settings.height / PX_PER_CM).toFixed(2) : '0.00';

  const elementsInSelectedLayer = useMemo(() => {
    const targetLayer = selectedLayerId ?? layers[0]?.id;
    if (!targetLayer) {
      return [];
    }
    return elements.filter((element) => element.layerId === targetLayer);
  }, [elements, layers, selectedLayerId]);

  return {
    activePage,
    activePageIndex,
    elements,
    elementsInSelectedLayer,
    guides,
    heightCm,
    layers,
    orderedLayers,
    previewHtml,
    selectedElement,
    settings,
    widthCm,
  };
};
