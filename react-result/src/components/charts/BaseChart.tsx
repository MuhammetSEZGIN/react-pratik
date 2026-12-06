import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { useAppearance, chartTheme } from "../../themes/appearance";
import { useLocale } from "../../locales/i18n";
import { csvText, download } from "../../utils/download";
import { EmptyState, ErrorState } from "../common/States";
import { init } from "./engine";
import type { EChartsCoreOption, EChartsType } from "./engine";

export type ChartRenderer = "canvas" | "svg";
export type ChartCsv = {
  headers: string[];
  rows: (string | number | null)[][];
};

export interface BaseChartProps {
  title: string;
  option: EChartsCoreOption;
  height?: number;
  renderer?: ChartRenderer;
  empty?: boolean;
  csv?: ChartCsv;
  table?: ReactNode;
}

async function pngData(
  chart: EChartsType,
  renderer: ChartRenderer,
  backgroundColor: string,
) {
  if (renderer === "canvas")
    return chart.getDataURL({ type: "png", pixelRatio: 2, backgroundColor });
  const svg = new Image();
  svg.src = chart.getDataURL({ type: "svg", backgroundColor });
  await svg.decode();
  const canvas = document.createElement("canvas");
  canvas.width = chart.getWidth() * 2;
  canvas.height = chart.getHeight() * 2;
  canvas.getContext("2d")?.drawImage(svg, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

export function BaseChart({
  title,
  option,
  height = 308,
  renderer = "canvas",
  empty,
  csv,
  table,
}: BaseChartProps) {
  const { t } = useLocale();
  const { theme } = useAppearance();
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const instance = useRef<EChartsType | null>(null);
  const [activeRenderer, setRenderer] = useState(renderer);
  const [showTable, setShowTable] = useState(false);
  const [failed, setFailed] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const showChart = !empty && !showTable;

  useEffect(() => {
    if (!showChart || !host.current) return;
    const element = host.current;
    let chart: EChartsType | undefined;
    let observer: ResizeObserver | undefined;
    let frame = 0;
    try {
      chart = init(element, undefined, { renderer: activeRenderer });
      instance.current = chart;
      observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          if (element.clientWidth && element.clientHeight)
            chart?.resize({ animation: { duration: 0 } });
        });
      });
      observer.observe(element);
    } catch {
      setFailed(true);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      chart?.dispose();
      instance.current = null;
    };
  }, [activeRenderer, showChart]);

  useEffect(() => {
    if (!instance.current) return;
    try {
      instance.current.setOption(
        { ...option, aria: { enabled: true, label: { description: title } } },
        { notMerge: true },
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [activeRenderer, option, showChart, title]);

  useEffect(() => {
    function update() {
      setFullscreen(document.fullscreenElement === panel.current);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.fullscreenElement)
        setFullscreen(false);
    }
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  async function exportPng() {
    if (!instance.current) return;
    setExportFailed(false);
    try {
      const data = await pngData(
        instance.current,
        activeRenderer,
        chartTheme[theme].background,
      );
      download(`${title}.png`, data);
    } catch {
      setExportFailed(true);
    }
  }

  async function toggleFullscreen() {
    try {
      if (fullscreen) await document.exitFullscreen();
      else await panel.current?.requestFullscreen();
    } catch {
      // A constrained iframe can forbid the browser fullscreen API.
      setFullscreen(!fullscreen);
    }
  }

  return (
    <section
      ref={panel}
      className={`card chart-card${fullscreen ? " chart-fullscreen" : ""}`}
      aria-label={title}
    >
      <div className="card-head">
        <div>
          <h2>{title}</h2>
        </div>
        <div className="chart-actions">
          {table && (
            <div
              className="segmented icon-segmented"
              role="group"
              aria-label={t("view")}
            >
              <button
                type="button"
                aria-pressed={!showTable}
                onClick={() => setShowTable(false)}
              >
                {t("chart")}
              </button>
              <button
                type="button"
                aria-pressed={showTable}
                onClick={() => setShowTable(true)}
              >
                {t("table")}
              </button>
            </div>
          )}
          <button
            type="button"
            className="icon-button fullscreen-button"
            aria-label={t(fullscreen ? "closeFullscreen" : "fullscreen")}
            title={t(fullscreen ? "closeFullscreen" : "fullscreen")}
            onClick={() => void toggleFullscreen()}
          >
            {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          {((showChart && !failed) || csv) && (
            <details className="menu-details chart-menu">
              <summary className="icon-button" aria-label={t("chartControls")}>
                ⋯
              </summary>
              <div className="popover">
                {csv && (
                  <button
                    type="button"
                    onClick={() =>
                      download(`${title}.csv`, csvText(csv.headers, csv.rows))
                    }
                  >
                    {t("csv")}
                  </button>
                )}
                {showChart && !failed && (
                  <>
                    <button type="button" onClick={() => void exportPng()}>
                      {t("png")}
                    </button>
                    <label>
                      {t("renderer")}{" "}
                      <select
                        value={activeRenderer}
                        onChange={(event) =>
                          setRenderer(event.target.value as ChartRenderer)
                        }
                      >
                        <option value="canvas">Canvas</option>
                        <option value="svg">SVG</option>
                      </select>
                    </label>
                  </>
                )}
              </div>
            </details>
          )}
        </div>
      </div>
      {showTable ? (
        table
      ) : empty ? (
        <EmptyState />
      ) : (
        <div className="chart-frame" style={{ minHeight: height }}>
          {failed && (
            <ErrorState
              retry={() => {
                setFailed(false);
                setRenderer(activeRenderer === "canvas" ? "svg" : "canvas");
              }}
            />
          )}
          <div
            className="chart-canvas"
            ref={host}
            role="img"
            aria-label={title}
            style={{ height, visibility: failed ? "hidden" : undefined }}
          />
        </div>
      )}
      {exportFailed && (
        <p className="inline-error" role="alert">
          {t("exportError")}
        </p>
      )}
    </section>
  );
}
