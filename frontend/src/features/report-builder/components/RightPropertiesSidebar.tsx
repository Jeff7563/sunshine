
import type { RefObject } from 'react';
import type { ReportElement, ReportLayer, ReportPageFormat, ReportPageOrientation, ReportPageSettings } from '../types/schema';
import { tableCellDataToTsv } from '../utils/tableUtils';
import { PAGE_FORMAT_OPTIONS, TEXT_FONT_OPTIONS } from '../pages/builderOptions';
import type { NumericEditableField } from '../pages/builderTypes';
import { inputStyle, panelStyle, sectionTitleStyle } from '../pages/builderStyles';
import TextStyleCheckboxes from './TextStyleCheckboxes';

interface RightPropertiesSidebarProps {
  settings: ReportPageSettings;
  layers: ReportLayer[];
  selectedElement: ReportElement | null;
  widthCm: string;
  heightCm: string;
  textEditorRef: RefObject<HTMLTextAreaElement>;
  setPageLayout: (format: Exclude<ReportPageFormat, 'Custom'>, orientation: ReportPageOrientation) => void;
  patchNumber: (field: NumericEditableField, value: string) => void;
  updateSelectedElement: (patch: Partial<ReportElement>) => void;
  updateSelectedTableRows: (value: number) => void;
  updateSelectedTableColumns: (value: number) => void;
  updateSelectedTableFromText: (raw: string) => void;
}

const RightPropertiesSidebar = ({
  settings,
  layers,
  selectedElement,
  widthCm,
  heightCm,
  textEditorRef,
  setPageLayout,
  patchNumber,
  updateSelectedElement,
  updateSelectedTableRows,
  updateSelectedTableColumns,
  updateSelectedTableFromText,
}: RightPropertiesSidebarProps) => {
  return (
  <>
  <aside style={{ display: 'grid', gap: 10, minWidth: 0 }}>
    <section style={panelStyle}>
      <h2 style={sectionTitleStyle}>Document</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <div>
          <div style={{ fontSize: 11, marginBottom: 4 }}>Format</div>
          <select
            style={inputStyle}
            value={settings.format}
            onChange={(event) => {
              const next = event.target.value as ReportPageFormat;
              if (next !== 'Custom') {
                setPageLayout(next, settings.orientation);
              }
            }}
          >
            {PAGE_FORMAT_OPTIONS.map((format) => (
              <option key={format} value={format}>{format}</option>
            ))}
            <option value="Custom">Custom</option>
          </select>
        </div>
        <div>
          <div style={{ fontSize: 11, marginBottom: 4 }}>Orientation</div>
          <select
            style={inputStyle}
            value={settings.orientation}
            onChange={(event) => {
              const next = event.target.value as ReportPageOrientation;
              if (settings.format !== 'Custom') {
                setPageLayout(settings.format, next);
              }
            }}
          >
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </div>
      </div>
      <div style={{ marginTop: 6, fontSize: 11, color: '#526075' }}>
        Current: {widthCm} x {heightCm} cm
      </div>
    </section>

    <section style={panelStyle}>
      <h2 style={sectionTitleStyle}>Selection</h2>
      {!selectedElement ? (
        <p style={{ margin: 0, fontSize: 12, color: '#5a677a' }}>Select an element to edit</p>
      ) : (
        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ fontSize: 11, color: '#5a677a' }}>{selectedElement.type.toUpperCase()} | {selectedElement.id.slice(0, 8)}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <input style={inputStyle} type="number" value={selectedElement.x} onChange={(event) => patchNumber('x', event.target.value)} />
            <input style={inputStyle} type="number" value={selectedElement.y} onChange={(event) => patchNumber('y', event.target.value)} />
            <input style={inputStyle} type="number" value={selectedElement.width} onChange={(event) => patchNumber('width', event.target.value)} />
            <input style={inputStyle} type="number" value={selectedElement.height} onChange={(event) => patchNumber('height', event.target.value)} />
            <input style={inputStyle} type="number" value={selectedElement.rotation} onChange={(event) => patchNumber('rotation', event.target.value)} />
            <select
              style={inputStyle}
              value={selectedElement.layerId}
              onChange={(event) => updateSelectedElement({ layerId: event.target.value } as Partial<ReportElement>)}
            >
              {layers.map((layer) => (
                <option key={layer.id} value={layer.id}>{layer.name}</option>
              ))}
            </select>
          </div>

          {selectedElement.type === 'text' ? (
            <>
              <div style={{ fontSize: 11, color: '#5a677a' }}>Edit text in this box directly</div>
              <textarea
                ref={textEditorRef}
                style={{ ...inputStyle, minHeight: 80 }}
                value={selectedElement.text}
                onChange={(event) => updateSelectedElement({ text: event.target.value })}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <input style={inputStyle} type="number" value={selectedElement.fontSize} onChange={(event) => patchNumber('fontSize', event.target.value)} />
                <select
                  style={inputStyle}
                  value={selectedElement.fontFamily}
                  onChange={(event) => updateSelectedElement({ fontFamily: event.target.value })}
                >
                  {TEXT_FONT_OPTIONS.map((font) => (
                    <option key={font} value={font}>{font}</option>
                  ))}
                </select>
                <TextStyleCheckboxes
                  bold={selectedElement.bold}
                  italic={selectedElement.italic}
                  underline={selectedElement.underline}
                  onBoldChange={(checked) => updateSelectedElement({ bold: checked })}
                  onItalicChange={(checked) => updateSelectedElement({ italic: checked })}
                  onUnderlineChange={(checked) => updateSelectedElement({ underline: checked })}
                />
              </div>
              <div style={{ fontSize: 11, color: '#526075' }}>Text style icons on toolbar</div>
            </>
          ) : null}

          {selectedElement.type === 'rect' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              <input style={{ ...inputStyle, padding: 2 }} type="color" value={selectedElement.fill} onChange={(event) => updateSelectedElement({ fill: event.target.value })} />
              <input style={{ ...inputStyle, padding: 2 }} type="color" value={selectedElement.stroke} onChange={(event) => updateSelectedElement({ stroke: event.target.value })} />
              <input style={inputStyle} type="number" value={selectedElement.strokeWidth} onChange={(event) => patchNumber('strokeWidth', event.target.value)} />
            </div>
          ) : null}

          {selectedElement.type === 'image' ? (
            <div style={{ display: 'grid', gap: 6 }}>
              <input
                style={inputStyle}
                type="text"
                value={selectedElement.src}
                onChange={(event) => updateSelectedElement({ src: event.target.value })}
                placeholder="Image URL"
              />
              <select
                style={inputStyle}
                value={selectedElement.fit}
                onChange={(event) => updateSelectedElement({ fit: event.target.value as 'cover' | 'contain' | 'fill' })}
              >
                <option value="cover">cover</option>
                <option value="contain">contain</option>
                <option value="fill">fill</option>
              </select>
            </div>
          ) : null}

          {selectedElement.type === 'table' ? (
            <div style={{ display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 11, color: '#5a677a' }}>Double-click any cell on canvas to edit text directly.</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <input
                  style={inputStyle}
                  type="number"
                  min={1}
                  value={selectedElement.rows}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (Number.isFinite(value)) {
                      updateSelectedTableRows(value);
                    }
                  }}
                />
                <input
                  style={inputStyle}
                  type="number"
                  min={1}
                  value={selectedElement.columns}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (Number.isFinite(value)) {
                      updateSelectedTableColumns(value);
                    }
                  }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6 }}>
                <input style={{ ...inputStyle, padding: 2 }} type="color" value={selectedElement.headerFill} onChange={(event) => updateSelectedElement({ headerFill: event.target.value })} />
                <input style={{ ...inputStyle, padding: 2 }} type="color" value={selectedElement.cellFill} onChange={(event) => updateSelectedElement({ cellFill: event.target.value })} />
                <input style={{ ...inputStyle, padding: 2 }} type="color" value={selectedElement.stroke} onChange={(event) => updateSelectedElement({ stroke: event.target.value })} />
                <input style={{ ...inputStyle, padding: 2 }} type="color" value={selectedElement.color} onChange={(event) => updateSelectedElement({ color: event.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <input style={inputStyle} type="number" value={selectedElement.strokeWidth} onChange={(event) => patchNumber('strokeWidth', event.target.value)} />
                <input style={inputStyle} type="number" min={1} value={selectedElement.fontSize} onChange={(event) => patchNumber('fontSize', event.target.value)} />
                <select
                  style={inputStyle}
                  value={selectedElement.fontFamily}
                  onChange={(event) => updateSelectedElement({ fontFamily: event.target.value })}
                >
                  {TEXT_FONT_OPTIONS.map((font) => (
                    <option key={font} value={font}>{font}</option>
                  ))}
                </select>
              </div>
              <TextStyleCheckboxes
                bold={selectedElement.bold}
                italic={selectedElement.italic}
                underline={selectedElement.underline}
                onBoldChange={(checked) => updateSelectedElement({ bold: checked })}
                onItalicChange={(checked) => updateSelectedElement({ italic: checked })}
                onUnderlineChange={(checked) => updateSelectedElement({ underline: checked })}
              />
              <textarea
                style={{ ...inputStyle, minHeight: 90, fontFamily: 'Consolas, monospace', fontSize: 11 }}
                value={tableCellDataToTsv(selectedElement.cellData, selectedElement.rows, selectedElement.columns)}
                onChange={(event) => updateSelectedTableFromText(event.target.value)}
                placeholder="Table data (tab = next column, new line = next row)"
              />
            </div>
          ) : null}
        </div>
      )}
    </section>

  </aside>
  </>
  );
};

export default RightPropertiesSidebar;
