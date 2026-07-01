import { useEffect, useState, type RefObject } from "react";
import type { ReportGuides, ReportWorkspacePage } from '@/regionAPI/report-builder/types/schema';
import type { DataRow, DataStatus } from '@/regionAPI/report-builder/pageHooks/useReportViewData';
import { ZOOM_LEVELS } from "../../pages/builderOptions";
import {
  activeButtonStyle,
  buttonStyle,
  panelStyle,
  paperFrameStyle,
} from "../../pages/builderStyles";
import FloatingGuidesPanel from "./FloatingGuidesPanel";
import { RulerHorizontal, RulerVertical } from "./PageRulers";
import ReportBuilderCanvas from "./ReportBuilderCanvas";

type DraggingGuide = {
  axis: "vertical" | "horizontal";
  value: number;
};

interface ReportWorkspacePanelProps {
  activePage: ReportWorkspacePage;
  activePageIndex: number;
  pageCount: number;
  viewMode: "design" | "preview" | "data";
  previewHtml: string;
  zoomPercent: number;
  zoomScale: number;
  showRulers: boolean;
  guidesPanelOpen: boolean;
  designViewportRef: RefObject<HTMLDivElement>;
  dataEndpoint: string;
  dataStatus: DataStatus;
  dataError: string;
  dataColumns: string[];
  viewRows: DataRow[];
  gridEnabled: boolean;
  snapToGrid: boolean;
  showGuides: boolean;
  gridSize: number;
  snapThreshold: number;
  columnCountInput: string;
  columnMarginInput: string;
  columnGutterInput: string;
  verticalGuideInput: string;
  horizontalGuideInput: string;
  guides: ReportGuides;
  applyZoom: (next: number) => void;
  nudgeZoom: (delta: number) => void;
  loadViewData: () => void | Promise<void>;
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
  addGuide: (axis: "vertical" | "horizontal", value: number) => void;
  removeGuide: (axis: "vertical" | "horizontal", value: number) => void;
  clearGuides: () => void;
  // Table preview for Word-style grid picker
  tablePreview: { rows: number; columns: number } | null;
}

const ReportWorkspacePanel = ({
  activePage,
  activePageIndex,
  pageCount,
  viewMode,
  previewHtml,
  zoomPercent,
  zoomScale,
  showRulers,
  guidesPanelOpen,
  designViewportRef,
  dataEndpoint,
  dataStatus,
  dataError,
  dataColumns,
  viewRows,
  gridEnabled,
  snapToGrid,
  showGuides,
  gridSize,
  snapThreshold,
  columnCountInput,
  columnMarginInput,
  columnGutterInput,
  verticalGuideInput,
  horizontalGuideInput,
  guides,
  applyZoom,
  nudgeZoom,
  loadViewData,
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
  tablePreview,
}: ReportWorkspacePanelProps) => {
  const settings = activePage.schema.settings;
  const [draggingGuide, setDraggingGuide] = useState<DraggingGuide | null>(
    null,
  );

  const rulerThickness = 24;

  const getGuideValueFromPointer = (
    axis: "vertical" | "horizontal",
    clientX: number,
    clientY: number,
  ): number | null => {
    const viewport = designViewportRef.current;
    if (!viewport) {
      return null;
    }

    const rect = viewport.getBoundingClientRect();
    const offset = showRulers ? rulerThickness : 0;

    if (axis === "vertical") {
      const raw =
        (viewport.scrollLeft + (clientX - rect.left) - offset) / zoomScale;
      return Math.max(0, Math.min(settings.width, Math.round(raw)));
    }

    const raw = (viewport.scrollTop + (clientY - rect.top) - offset) / zoomScale;
    return Math.max(0, Math.min(settings.height, Math.round(raw)));
  };

  useEffect(() => {
    if (!draggingGuide) {
      return;
    }

    const onMouseMove = (event: MouseEvent) => {
      const nextValue = getGuideValueFromPointer(
        draggingGuide.axis,
        event.clientX,
        event.clientY,
      );
      if (!Number.isFinite(nextValue)) {
        return;
      }

      setDraggingGuide((previous) => {
        if (!previous || previous.axis !== draggingGuide.axis) {
          return previous;
        }
        return {
          ...previous,
          value: nextValue as number,
        };
      });
    };

    const onMouseUp = () => {
      setDraggingGuide((previous) => {
        if (!previous) {
          return null;
        }
        setShowGuides(true);
        addGuide(previous.axis, previous.value);
        return null;
      });
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [addGuide, designViewportRef, draggingGuide, setShowGuides, showRulers, settings.height, settings.width, zoomScale]);

  const startVerticalGuideDrag = (value: number) => {
    setDraggingGuide({
      axis: "vertical",
      value: Math.max(0, Math.min(settings.width, Math.round(value))),
    });
  };

  const startHorizontalGuideDrag = (value: number) => {
    setDraggingGuide({
      axis: "horizontal",
      value: Math.max(0, Math.min(settings.height, Math.round(value))),
    });
  };

  return (
    <main
      style={{ ...panelStyle, minHeight: 760, minWidth: 0, overflow: "hidden" }}
    >
      <div
        style={{
          marginBottom: 8,
          display: "flex",
          alignItems: "center",
          gap: 6,
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: 12, color: "#445268" }}>
          Zoom {zoomPercent}%
        </span>
        <button style={buttonStyle} onClick={() => nudgeZoom(-5)}>
          -
        </button>
        {ZOOM_LEVELS.map((level) => (
          <button
            key={`zoom-${level}`}
            style={zoomPercent === level ? activeButtonStyle : buttonStyle}
            onClick={() => applyZoom(level)}
          >
            {level}%
          </button>
        ))}
        <button style={buttonStyle} onClick={() => nudgeZoom(5)}>
          +
        </button>
        <div
          style={{
            marginBottom: 8,
            fontSize: 12,
            color: "#445268",
            padding: "2px 6px",
            background: "#f0f4f8",
            borderRadius: 4,
          }}
        >
          Page {activePageIndex + 1} / {pageCount}
        </div>
      </div>

      {viewMode === "design" ? (
        <div
          ref={designViewportRef}
          style={{
            position: "relative",
            paddingLeft: showRulers ? 24 : 0,
            paddingTop: showRulers ? 24 : 0,
            overflow: "auto",
            maxWidth: "100%",
            maxHeight: "calc(100vh - 260px)",
          }}
        >
          {showRulers ? (
            <RulerHorizontal
              width={settings.width}
              onStartGuideDrag={startVerticalGuideDrag}
            />
          ) : null}
          {showRulers ? (
            <RulerVertical
              height={settings.height}
              onStartGuideDrag={startHorizontalGuideDrag}
            />
          ) : null}
          {guidesPanelOpen ? (
            <FloatingGuidesPanel
              gridEnabled={gridEnabled}
              snapToGrid={snapToGrid}
              showRulers={showRulers}
              showGuides={showGuides}
              gridSize={gridSize}
              snapThreshold={snapThreshold}
              columnCountInput={columnCountInput}
              columnMarginInput={columnMarginInput}
              columnGutterInput={columnGutterInput}
              verticalGuideInput={verticalGuideInput}
              horizontalGuideInput={horizontalGuideInput}
              guides={guides}
              setGridEnabled={setGridEnabled}
              setSnapToGrid={setSnapToGrid}
              setShowRulers={setShowRulers}
              setShowGuides={setShowGuides}
              setGridSize={setGridSize}
              setSnapThreshold={setSnapThreshold}
              setColumnCountInput={setColumnCountInput}
              setColumnMarginInput={setColumnMarginInput}
              setColumnGutterInput={setColumnGutterInput}
              setVerticalGuideInput={setVerticalGuideInput}
              setHorizontalGuideInput={setHorizontalGuideInput}
              applyColumnGuides={applyColumnGuides}
              addGuide={addGuide}
              removeGuide={removeGuide}
              clearGuides={clearGuides}
            />
          ) : null}
          <div
            style={{
              width: settings.width * zoomScale,
              height: settings.height * zoomScale,
              position: "relative",
            }}
          >
            {draggingGuide?.axis === "vertical" ? (
              <div
                style={{
                  position: "absolute",
                  left: draggingGuide.value * zoomScale,
                  top: 0,
                  width: 1,
                  height: settings.height * zoomScale,
                  background: "#2f80ed",
                  boxShadow: "0 0 0 1px rgba(47,128,237,0.2)",
                  zIndex: 20,
                  pointerEvents: "none",
                }}
              />
            ) : null}
            {draggingGuide?.axis === "horizontal" ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: draggingGuide.value * zoomScale,
                  width: settings.width * zoomScale,
                  height: 1,
                  background: "#2f80ed",
                  boxShadow: "0 0 0 1px rgba(47,128,237,0.2)",
                  zIndex: 20,
                  pointerEvents: "none",
                }}
              />
            ) : null}
            <div
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: "top left",
                ...paperFrameStyle,
              }}
            >
              <ReportBuilderCanvas tablePreview={tablePreview} />
            </div>
            <div
              style={{
                position: "absolute",
                right: 8,
                bottom: 8,
                fontSize: 10,
                color: "#4a5a71",
                background: "rgba(255,255,255,0.92)",
                border: "1px solid #d4dbe6",
                padding: "2px 6px",
              }}
            >
              Paper {settings.width} x {settings.height}
            </div>
          </div>
        </div>
      ) : null}

      {viewMode === "preview" ? (
        <div
          style={{
            border: "1px solid #c4ccd8",
            minHeight: 640,
            background: "#f7f9fc",
            padding: 12,
            overflow: "auto",
          }}
        >
          <div
            style={{
              width: settings.width * zoomScale,
              minHeight: settings.height * zoomScale,
              background: "#ffffff",
              border: "1px solid #d8dfe9",
              marginInline: "auto",
            }}
          >
            <div
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: "top left",
                width: settings.width,
                minHeight: settings.height,
              }}
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          </div>
        </div>
      ) : null}

      {viewMode === "data" ? (
        <div
          style={{
            border: "1px solid #c4ccd8",
            minHeight: 640,
            background: "#ffffff",
            padding: 12,
            overflow: "auto",
          }}
        >
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <button style={buttonStyle} onClick={loadViewData}>
              Reload DB Data
            </button>
            <span style={{ fontSize: 12, color: "#4f5f75" }}>
              Endpoint: {dataEndpoint}
            </span>
          </div>

          {dataStatus === "loading" ? (
            <p style={{ margin: 0 }}>Loading data...</p>
          ) : null}
          {dataStatus === "error" ? (
            <p style={{ margin: 0, color: "#b42318" }}>
              Failed to fetch data: {dataError}
            </p>
          ) : null}
          {dataStatus === "ready" ? (
            <div style={{ overflow: "auto", border: "1px solid #d7deea" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12,
                }}
              >
                <thead>
                  <tr style={{ background: "#eef3fa" }}>
                    {dataColumns.map((column) => (
                      <th
                        key={column}
                        style={{
                          textAlign: "left",
                          padding: "8px 10px",
                          borderBottom: "1px solid #d7deea",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {viewRows.map((row, index) => (
                    <tr
                      key={`row-${index}`}
                      style={{
                        background: index % 2 === 0 ? "#ffffff" : "#f9fbff",
                      }}
                    >
                      {dataColumns.map((column) => (
                        <td
                          key={`${index}-${column}`}
                          style={{
                            padding: "7px 10px",
                            borderBottom: "1px solid #edf2f7",
                          }}
                        >
                          {String(row[column] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {dataStatus === "idle" ? (
            <p style={{ margin: 0, color: "#526075" }}>
              Click Reload DB Data to fetch rows.
            </p>
          ) : null}
        </div>
      ) : null}
    </main>
  );
};

export default ReportWorkspacePanel;
