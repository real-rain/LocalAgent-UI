/*
 * @Description: 按需加载 Mermaid，并根据源文本渲染图表。
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-08 21:50:04
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-09 18:26:53
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\chat\MermaidDiagram.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */

import { memo, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  isMermaidSourceComplete,
  normalizeMermaidSource,
} from "./normalizeMermaidSource";

interface MermaidDiagramProps {
  source: string;
  isStreaming?: boolean;
}

let mermaidInitialization: Promise<typeof import("mermaid")> | null = null;

async function loadMermaid() {
  mermaidInitialization ??= import("mermaid").then((module) => {
    const config = {
      startOnLoad: false,
      suppressErrorRendering: true,
      securityLevel: "strict" as const,
      theme: "dark" as const,
      themeVariables: {
        background: "transparent",
        primaryColor: "#14223b",
        primaryBorderColor: "#38bdf8",
        primaryTextColor: "#f1f5fb",
        secondaryColor: "#111827",
        tertiaryColor: "#0c1220",
        lineColor: "#7dd3fc",
        textColor: "#e2e8f0",
      },
    };
    Object.assign(config, { useMaxWidth: true });
    module.default.initialize(config);
    return module;
  });
  return mermaidInitialization;
}

const BLOCKED_SVG_TAGS = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "audio",
  "video",
]);

/**
 * 对 Mermaid 产出的 SVG 进行纵深净化，剥离脚本元素、内联事件属性及危险协议链接。
 */
function sanitizeMermaidSvg(rawSvg: string): SVGElement | null {
  const parsed = new DOMParser().parseFromString(rawSvg, "image/svg+xml");
  const svg = parsed.documentElement;
  if (!svg || svg.tagName.toLowerCase() !== "svg") return null;
  if (parsed.querySelector("parsererror")) return null;

  const elements = [svg, ...Array.from(svg.querySelectorAll("*"))];
  for (const element of elements) {
    if (BLOCKED_SVG_TAGS.has(element.tagName.toLowerCase())) {
      element.remove();
      continue;
    }
    for (const attr of Array.from(element.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith("on")) {
        element.removeAttribute(attr.name);
        continue;
      }
      if (
        (name === "href" || name === "xlink:href" || name === "src") &&
        (value.startsWith("javascript:") ||
          value.startsWith("vbscript:") ||
          value.startsWith("data:text/html"))
      ) {
        element.removeAttribute(attr.name);
      }
    }
  }

  return document.importNode(svg, true) as unknown as SVGElement;
}

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timeout);
  }, [delay, value]);

  return debouncedValue;
}

/**
 * 渲染已完成的 Mermaid 源文本；流式内容等待稳定后再进行解析。
 * @param props Mermaid 源文本及流式状态。
 * @returns 已渲染图表或安静的加载占位卡片。
 */
export const MermaidDiagram = memo(function MermaidDiagram({
  source,
  isStreaming = false,
}: MermaidDiagramProps) {
  const { t } = useTranslation();
  const id = useRef(`mermaid-${useId().replace(/:/g, "")}`);
  const containerRef = useRef<HTMLDivElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const debouncedSource = useDebouncedValue(source, 300);
  const normalizedSource = normalizeMermaidSource(debouncedSource);
  const canRender =
    source === debouncedSource &&
    normalizedSource.length > 0 &&
    (!isStreaming || isMermaidSourceComplete(debouncedSource));
  const chartCode = canRender ? normalizedSource : "";
  const [result, setResult] = useState<{
    source: string;
    failed?: boolean;
  }>({ source: "" });
  const failed =
    chartCode.length > 0 &&
    result.source === chartCode &&
    result.failed === true;

  useEffect(() => {
    const container = diagramRef.current;
    if (!container) return;

    container.replaceChildren();
    if (!chartCode) return;

    let isActive = true;
    void (async () => {
      try {
        const module = await loadMermaid();
        const { svg: renderedSvg } = await module.default.render(
          id.current,
          chartCode,
        );
        if (!isActive) return;

        const sanitizedSvg = sanitizeMermaidSvg(renderedSvg);
        if (!sanitizedSvg) {
          setResult({ source: chartCode, failed: true });
          return;
        }
        container.replaceChildren(sanitizedSvg);
        const svgElement = container.querySelector("svg");
        const outerContainer = containerRef.current;
        if (svgElement) {
          const bounds = svgElement.getBoundingClientRect();
          const viewBox = svgElement.viewBox.baseVal;
          const parsePixelDimension = (value: string | null) => {
            if (!value || value.trim().endsWith("%")) return 0;
            const dimension = Number.parseFloat(value);
            return Number.isFinite(dimension) ? dimension : 0;
          };
          const width =
            bounds.width ||
            parsePixelDimension(svgElement.getAttribute("width")) ||
            viewBox.width ||
            640;
          const aspectRatio =
            viewBox.width > 0 && viewBox.height > 0
              ? viewBox.height / viewBox.width
              : 0;
          const height =
            aspectRatio > 0
              ? width * aspectRatio
              : bounds.height ||
                parsePixelDimension(svgElement.getAttribute("height")) ||
                120;

          svgElement.setAttribute("width", `${Math.round(width)}`);
          svgElement.setAttribute("height", `${Math.round(height)}`);
          svgElement.style.width = `${width}px`;
          svgElement.style.height = `${height}px`;
          svgElement.style.display = "block";
          svgElement.style.maxWidth = "100%";
          if (outerContainer) {
            outerContainer.style.minHeight = `${Math.max(
              160,
              Math.ceil(height + 34),
            )}px`;
          }
        }
        setResult({ source: chartCode });
      } catch {
        if (isActive) setResult({ source: chartCode, failed: true });
      }
    })();

    return () => {
      isActive = false;
    };
  }, [chartCode]);

  if (
    !isStreaming &&
    (failed || (source.trim().length > 0 && normalizedSource.length === 0))
  ) {
    return (
      <pre className="liquid-glass-chamber my-3 overflow-x-auto rounded-2xl p-4 text-sm text-slate-200">
        <code className="whitespace-pre">{source}</code>
      </pre>
    );
  }

  return (
    <div
      ref={containerRef}
      className="liquid-glass-chamber my-4 flex min-h-[160px] w-full items-center justify-center overflow-x-auto rounded-2xl p-4"
      style={{ contain: "layout inline-size", maxWidth: "100%" }}
      aria-label={t("chat.mermaidDiagram")}
      aria-busy={!chartCode || result.source !== chartCode}
    >
      <div className="relative w-fit min-w-full">
        <div
          ref={diagramRef}
          className="flex w-fit min-w-full justify-center"
        />
        {(!chartCode || result.source !== chartCode || failed) && (
          <p
            className="absolute inset-0 flex items-center justify-center text-xs text-slate-400"
            role="status"
          >
            {t("chat.renderingDiagram")}
          </p>
        )}
      </div>
    </div>
  );
});
