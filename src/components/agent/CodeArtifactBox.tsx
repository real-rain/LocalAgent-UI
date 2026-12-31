/*
 * @Description: 代码 Preview 预览沙盒
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-07 20:08:31
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-07 20:10:29
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\agent\CodeArtifactBox.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Maximize2, Minimize2, X } from "lucide-react";
import hljs from "highlight.js/lib/common";
import { useTranslation } from "react-i18next";
import { wrapSandboxHtml } from "../../core/utils/sandboxTemplate";

interface CodeArtifactBoxProps {
  language: string;
  code: string;
  previewCode?: string;
  title?: string;
  initialView?: ArtifactTab;
  onClose?: () => void;
}

type ArtifactTab = "code" | "preview";

const PREVIEW_LANGUAGES = new Set([
  "html",
  "svg",
  "css",
  "js",
  "javascript",
  "react",
]);

/**
 * 渲染代码产物，并提供复制、全屏及受支持的预览操作。
 * @param props 代码语言、源代码、可选预览代码与标题。
 * @returns 代码产物面板。
 */
export function CodeArtifactBox({
  language,
  code,
  previewCode,
  title,
  initialView = "code",
  onClose,
}: CodeArtifactBoxProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<ArtifactTab>(initialView);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const supportsPreview = PREVIEW_LANGUAGES.has(language.toLowerCase());
  const sandboxHtml = useMemo(
    () => wrapSandboxHtml(previewCode ?? code, language),
    [previewCode, code, language],
  );
  // 将语言别名映射为 highlight.js 支持的名称；找不到对应语法时使用自动识别。
  const highlightedCode = useMemo(() => {
    const normalizedLanguage =
      language.toLowerCase() === "html" || language.toLowerCase() === "svg"
        ? "xml"
        : language.toLowerCase() === "js"
          ? "javascript"
          : language.toLowerCase();
    try {
      return hljs.getLanguage(normalizedLanguage)
        ? hljs.highlight(code, {
            language: normalizedLanguage,
            ignoreIllegals: true,
          }).value
        : hljs.highlightAuto(code).value;
    } catch {
      return hljs.highlightAuto(code).value;
    }
  }, [code, language]);

  useEffect(() => {
    if (copyStatus !== "copied") return;
    const timeout = window.setTimeout(() => setCopyStatus("idle"), 2000);
    return () => window.clearTimeout(timeout);
  }, [copyStatus]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleToggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  };

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  const showingPreview = supportsPreview && activeTab === "preview";

  return (
    <div
      ref={containerRef}
      className={`liquid-glass-elevated overflow-hidden text-left text-sm text-slate-100 ${
        isFullscreen ? "flex h-screen flex-col rounded-none" : "rounded-2xl"
      }`}
    >
      <header className="flex min-h-12 items-center gap-3 border-b border-white/10 bg-white/[0.04] px-3.5 py-2">
        <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.07] px-2.5 py-0.5 font-mono text-xs text-sky-200">
          {language}
        </span>
        {title && (
          <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-200">
            {title}
          </span>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {showingPreview && (
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
              aria-label={
                isFullscreen ? t("common.exitFullscreen") : t("common.fullscreen")
              }
              title={
                isFullscreen ? t("common.exitFullscreen") : t("common.fullscreen")
              }
            >
              {isFullscreen ? (
                <Minimize2 className="size-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="size-3.5" aria-hidden="true" />
              )}
            </button>
          )}
          {supportsPreview && (
            <div
              className="mr-0.5 flex rounded-full border border-white/12 bg-black/35 p-0.5"
              role="tablist"
              aria-label={t("chat.artifactView")}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "code"}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                  activeTab === "code"
                    ? "bg-white/[0.15] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                    : "text-slate-400 hover:text-slate-100"
                }`}
                onClick={() => {
                  setActiveTab("code");
                  if (document.fullscreenElement === containerRef.current) {
                    void document.exitFullscreen().catch((error: unknown) => {
                      console.error(
                        "Unable to exit fullscreen for code preview.",
                        error,
                      );
                    });
                  }
                }}
              >
                {t("chat.code")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "preview"}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                  activeTab === "preview"
                    ? "bg-white/[0.15] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                    : "text-slate-400 hover:text-slate-100"
                }`}
                onClick={() => setActiveTab("preview")}
              >
                {t("chat.preview")}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => void copyCode()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-slate-200 transition-colors hover:bg-white/[0.11] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
            aria-label={
              copyStatus === "copied" ? t("chat.codeCopied") : t("chat.copyCode")
            }
          >
            {copyStatus === "copied" ? (
              <Check
                className="size-3.5 text-emerald-400"
                aria-hidden="true"
              />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            {copyStatus === "copied" ? t("chat.codeCopied") : t("common.copy")}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
              aria-label={t("common.close")}
              title={t("common.close")}
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {copyStatus === "error" && (
        <p
          className="border-b border-rose-400/25 bg-rose-950/60 px-3.5 py-2 text-xs text-rose-200"
          role="alert"
        >
          {t("chat.copyCodeError")}
        </p>
      )}

      {showingPreview ? (
        <div className={`bg-white ${isFullscreen ? "min-h-0 flex-1" : ""}`}>
          <iframe
            key="preview-iframe"
            title={t("chat.previewTitle", {
              title: title ?? language,
            })}
            className={`w-full border-0 bg-white ${
              isFullscreen ? "h-full" : "h-[450px] rounded-b-2xl"
            }`}
            srcDoc={sandboxHtml}
            sandbox="allow-scripts allow-modals"
          />
        </div>
      ) : (
        <pre className="m-0 overflow-x-auto whitespace-pre bg-[#060911]/85 p-4 text-sm leading-6 text-slate-100">
          <code
            className={`hljs !block !bg-transparent !p-0 !text-inherit !text-sm !leading-6 language-${language.toLowerCase()}`}
            dangerouslySetInnerHTML={{ __html: highlightedCode }}
          />
        </pre>
      )}
    </div>
  );
}

export default CodeArtifactBox;
