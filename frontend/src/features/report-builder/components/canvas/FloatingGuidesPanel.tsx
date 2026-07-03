import { SectionTitle } from '@/components';
import type { CSSProperties } from 'react';
import type { ReportGuides } from '@/regionAPI/report-builder/types/schema';

interface FloatingGuidesPanelProps {
  gridEnabled: boolean;
  snapToGrid: boolean;
  showRulers: boolean;
  showGuides: boolean;
  gridSize: number;
  snapThreshold: number;
  columnCountInput: string;
  columnMarginInput: string;
  columnGutterInput: string;
  verticalGuideInput: string;
  horizontalGuideInput: string;
  guides: ReportGuides;
  setGridEnabled: (value: boolean) => void;
  setSnapToGrid: (value: boolean) => void;
  setShowRulers: (value: boolean) => void;
  setShowGuides: (value: boolean) => void;
  setGridSize: (value: number) => void;
  setSnapThreshold: (value: number) => void;
  setColumnCountInput: (value: string) => void;
  setColumnMarginInput: (value: string) => void;
  setColumnGutterInput: (value: string) => void;
  setVerticalGuideInput: (value: string) => void;
  setHorizontalGuideInput: (value: string) => void;
  applyColumnGuides: () => void;
  addGuide: (axis: 'vertical' | 'horizontal', value: number) => void;
  removeGuide: (axis: 'vertical' | 'horizontal', value: number) => void;
  clearGuides: () => void;
}

const panelStyle: CSSProperties = {
  background: '#ffffff',
  border: '1px solid #d0d7e2',
  borderRadius: 2,
  padding: 10,
};

const inputStyle: CSSProperties = {
  width: '100%',
  border: '1px solid #c4ccd8',
  borderRadius: 2,
  padding: '6px 8px',
  fontSize: 12,
  background: '#ffffff',
};

const buttonStyle: CSSProperties = {
  border: '1px solid #c4ccd8',
  borderRadius: 2,
  background: '#ffffff',
  color: '#1f2a37',
  padding: '6px 8px',
  fontSize: 12,
  cursor: 'pointer',
};

const sectionTitleStyle: CSSProperties = {
  margin: '0 0 8px',
  fontSize: 13,
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: 0.4,
};

const floatingPanelStyle: CSSProperties = {
  ...panelStyle,
  position: 'absolute',
  right: 10,
  top: 10,
  width: 290,
  zIndex: 5,
  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.18)',
};

const FloatingGuidesPanel = ({
  gridEnabled,
  snapToGrid,
  showRulers,
  showGuides,
  gridSize,
  snapThreshold,
  columnCountInput,
  columnMarginInput,
  columnGutterInput,
  verticalGuideInput,
  horizontalGuideInput,
  guides,
  setGridEnabled,
  setSnapToGrid,
  setShowRulers,
  setShowGuides,
  setGridSize,
  setSnapThreshold,
  setColumnCountInput,
  setColumnMarginInput,
  setColumnGutterInput,
  setVerticalGuideInput,
  setHorizontalGuideInput,
  applyColumnGuides,
  addGuide,
  removeGuide,
  clearGuides,
}: FloatingGuidesPanelProps) => {
  return (
    <section style={floatingPanelStyle}>
      <SectionTitle style={sectionTitleStyle}>Grid / Snap / Guides</SectionTitle>
      <details open>
        <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 6 }}>Quick</summary>
        <div style={{ display: 'grid', gap: 6 }}>
          <label style={{ fontSize: 12 }}><input type="checkbox" checked={gridEnabled} onChange={(event) => setGridEnabled(event.target.checked)} /> Grid</label>
          <label style={{ fontSize: 12 }}><input type="checkbox" checked={snapToGrid} onChange={(event) => setSnapToGrid(event.target.checked)} /> Snap</label>
          <label style={{ fontSize: 12 }}><input type="checkbox" checked={showRulers} onChange={(event) => setShowRulers(event.target.checked)} /> Ruler</label>
          <label style={{ fontSize: 12 }}><input type="checkbox" checked={showGuides} onChange={(event) => setShowGuides(event.target.checked)} /> Guides</label>
          <input style={inputStyle} type="number" value={gridSize} onChange={(event) => setGridSize(Number(event.target.value))} placeholder="Grid size" />
          <input style={inputStyle} type="number" value={snapThreshold} onChange={(event) => setSnapThreshold(Number(event.target.value))} placeholder="Snap threshold" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            <input style={inputStyle} type="number" value={columnCountInput} onChange={(event) => setColumnCountInput(event.target.value)} placeholder="Columns" />
            <input style={inputStyle} type="number" value={columnMarginInput} onChange={(event) => setColumnMarginInput(event.target.value)} placeholder="Margin" />
            <input style={inputStyle} type="number" value={columnGutterInput} onChange={(event) => setColumnGutterInput(event.target.value)} placeholder="Gutter" />
          </div>
          <button style={buttonStyle} onClick={applyColumnGuides}>Generate Columns Guides</button>
        </div>
      </details>

      <details style={{ marginTop: 8 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 6 }}>Manual Guides</summary>
        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 6 }}>
            <input style={inputStyle} value={verticalGuideInput} onChange={(event) => setVerticalGuideInput(event.target.value)} placeholder="Vertical guide px" />
            <button style={buttonStyle} onClick={() => {
              const value = Number(verticalGuideInput);
              if (Number.isFinite(value)) {
                addGuide('vertical', value);
                setVerticalGuideInput('');
              }
            }}>+</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 6 }}>
            <input style={inputStyle} value={horizontalGuideInput} onChange={(event) => setHorizontalGuideInput(event.target.value)} placeholder="Horizontal guide px" />
            <button style={buttonStyle} onClick={() => {
              const value = Number(horizontalGuideInput);
              if (Number.isFinite(value)) {
                addGuide('horizontal', value);
                setHorizontalGuideInput('');
              }
            }}>+</button>
          </div>

          <div style={{ display: 'grid', gap: 4, maxHeight: 100, overflow: 'auto' }}>
            {guides.vertical.map((guide) => (
              <button key={`v-${guide}`} style={buttonStyle} onClick={() => removeGuide('vertical', guide)}>V {guide}</button>
            ))}
            {guides.horizontal.map((guide) => (
              <button key={`h-${guide}`} style={buttonStyle} onClick={() => removeGuide('horizontal', guide)}>H {guide}</button>
            ))}
          </div>
          <button style={buttonStyle} onClick={clearGuides}>Clear Guides</button>
        </div>
      </details>
    </section>
  );
};

export default FloatingGuidesPanel;
