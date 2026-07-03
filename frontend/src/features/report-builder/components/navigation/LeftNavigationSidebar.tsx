import { SectionTitle } from '@/components';
import type { ReportElement, ReportLayer, ReportWorkspacePage } from '@/regionAPI/report-builder/types/schema';
import {
  LuChevronDown as ChevronDown,
  LuChevronUp as ChevronUp,
  LuCopy as Copy,
  LuEye as Eye,
  LuEyeOff as EyeOff,
  LuLock as Lock,
  LuLockOpen as LockOpen,
  LuTrash2 as Trash2,
} from 'react-icons/lu';
import { activeButtonStyle, buttonStyle, iconButtonStyle, panelStyle, sectionTitleStyle } from '../../pages/builderStyles';
import { getElementDisplayName } from '@/regionAPI/report-builder/utils/elementLabels';

interface LeftNavigationSidebarProps {
  pages: ReportWorkspacePage[];
  activePageId: string;
  layers: ReportLayer[];
  orderedLayers: ReportLayer[];
  selectedElementId: string | null;
  elementsInSelectedLayer: ReportElement[];
  selectedLayerId: string | null;
  setActivePageId: (pageId: string) => void;
  duplicatePage: (pageId?: string) => void;
  removePage: (pageId: string) => void;
  movePage: (pageId: string, direction: 'up' | 'down') => void;
  setSelectedLayerId: (layerId: string | null) => void;
  setSelectedElementId: (elementId: string | null) => void;
  toggleLayerVisibility: (layerId: string) => void;
  toggleLayerLock: (layerId: string) => void;
  moveLayer: (layerId: string, direction: 'up' | 'down') => void;
  removeLayer: (layerId: string) => void;
  duplicateElementById: (elementId: string) => void;
  removeElementById: (elementId: string) => void;
}

const LeftNavigationSidebar = ({
  pages,
  activePageId,
  layers,
  orderedLayers,
  selectedElementId,
  elementsInSelectedLayer,
  selectedLayerId,
  setActivePageId,
  duplicatePage,
  removePage,
  movePage,
  setSelectedLayerId,
  setSelectedElementId,
  toggleLayerVisibility,
  toggleLayerLock,
  moveLayer,
  removeLayer,
  duplicateElementById,
  removeElementById,
}: LeftNavigationSidebarProps) => (
  <aside style={{ display: 'grid', gap: 10, minWidth: 0 }}>
    <section style={panelStyle}>
      <SectionTitle style={sectionTitleStyle}>Pages</SectionTitle>
      <div style={{ display: 'grid', gap: 6, maxHeight: 300, overflow: 'auto' }}>
        {pages.map((page, index) => {
          const isActive = page.id === activePageId;
          const pageElements = page.schema.elements.length;
          return (
            <div key={page.id} style={{ border: '1px solid #c4ccd8', padding: 6, background: isActive ? '#e7eef8' : '#ffffff' }}>
              <button style={{ ...(isActive ? activeButtonStyle : buttonStyle), width: '100%', textAlign: 'left' }} onClick={() => setActivePageId(page.id)}>
                #{index + 1} {page.name}
              </button>
              <div style={{ fontSize: 11, marginTop: 4, color: '#526075' }}>
                {page.schema.settings.width} x {page.schema.settings.height}px | {pageElements} items
              </div>
              <div style={{ marginTop: 6, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <button style={iconButtonStyle} title="Move Up" aria-label="Move Up" onClick={() => movePage(page.id, 'up')} disabled={index === 0}><ChevronUp size={14} /></button>
                <button style={iconButtonStyle} title="Move Down" aria-label="Move Down" onClick={() => movePage(page.id, 'down')} disabled={index === pages.length - 1}><ChevronDown size={14} /></button>
                <button style={iconButtonStyle} title="Copy Page" aria-label="Copy Page" onClick={() => duplicatePage(page.id)}><Copy size={14} /></button>
                <button style={iconButtonStyle} title="Remove Page" aria-label="Remove Page" onClick={() => removePage(page.id)} disabled={pages.length <= 1}><Trash2 size={14} /></button>
              </div>
            </div>
          );
        })}
      </div>
    </section>

    <section style={panelStyle}>
      <SectionTitle style={sectionTitleStyle}>Layers</SectionTitle>
      <div style={{ display: 'grid', gap: 6, maxHeight: 340, overflow: 'auto' }}>
        {orderedLayers.map((layer) => (
          <div key={layer.id} style={{ border: '1px solid #c4ccd8', padding: 6 }}>
            <button
              style={{ ...(selectedLayerId === layer.id ? activeButtonStyle : buttonStyle), width: '100%', textAlign: 'left' }}
              onClick={() => {
                setSelectedLayerId(layer.id);
                setSelectedElementId(null);
              }}
            >
              {layer.name}
            </button>
            <div style={{ marginTop: 6, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <button style={iconButtonStyle} title={layer.visible ? 'Hide Layer' : 'Show Layer'} aria-label={layer.visible ? 'Hide Layer' : 'Show Layer'} onClick={() => toggleLayerVisibility(layer.id)}>{layer.visible ? <EyeOff size={14} /> : <Eye size={14} />}</button>
              <button style={iconButtonStyle} title={layer.locked ? 'Unlock Layer' : 'Lock Layer'} aria-label={layer.locked ? 'Unlock Layer' : 'Lock Layer'} onClick={() => toggleLayerLock(layer.id)}>{layer.locked ? <LockOpen size={14} /> : <Lock size={14} />}</button>
              <button style={iconButtonStyle} title="Move Layer Up" aria-label="Move Layer Up" onClick={() => moveLayer(layer.id, 'up')}><ChevronUp size={14} /></button>
              <button style={iconButtonStyle} title="Move Layer Down" aria-label="Move Layer Down" onClick={() => moveLayer(layer.id, 'down')}><ChevronDown size={14} /></button>
              <button style={iconButtonStyle} title="Delete Layer" aria-label="Delete Layer" onClick={() => removeLayer(layer.id)} disabled={layers.length <= 1}><Trash2 size={14} /></button>
            </div>

            {selectedLayerId === layer.id ? (
              <div style={{ marginTop: 8, borderTop: '1px solid #d4dbe6', paddingTop: 8 }}>
                <div style={{ marginBottom: 6, fontSize: 11, color: '#526075' }}>
                  {elementsInSelectedLayer.length} items
                </div>
                <div style={{ display: 'grid', gap: 6, maxHeight: 200, overflow: 'auto' }}>
                  {elementsInSelectedLayer.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 12, color: '#5a677a' }}>No elements</p>
                  ) : (
                    elementsInSelectedLayer.map((element) => (
                      <div
                        key={element.id}
                        style={{
                          border: selectedElementId === element.id ? '1px solid #0b3fbe' : '1px solid rgba(111,79,49,0.12)',
                          background: selectedElementId === element.id ? '#e7eef8' : '#ffffff',
                          padding: 6,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
                          <button
                            style={{
                              ...(selectedElementId === element.id ? activeButtonStyle : buttonStyle),
                              flex: 1,
                              textAlign: 'left',
                              padding: '4px 6px',
                            }}
                            onClick={() => setSelectedElementId(element.id)}
                          >
                            {getElementDisplayName(element)}
                          </button>
                          <button style={{ ...iconButtonStyle, padding: '4px 6px', minWidth: 30 }} onClick={() => duplicateElementById(element.id)} title="Duplicate" aria-label="Duplicate"><Copy size={14} /></button>
                          <button style={{ ...iconButtonStyle, padding: '4px 6px', minWidth: 30 }} onClick={() => removeElementById(element.id)} title="Delete" aria-label="Delete"><Trash2 size={14} /></button>
                        </div>
                        <div style={{ marginTop: 4, fontSize: 11, color: '#526075' }}>
                          {element.type.toUpperCase()} #{element.id.slice(0, 8)} | x:{Math.round(element.x)} y:{Math.round(element.y)} | {Math.round(element.width)} x {Math.round(element.height)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </section>

  </aside>
);

export default LeftNavigationSidebar;
