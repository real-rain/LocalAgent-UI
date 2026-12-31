/*
 * @Description: 提供本地 Ollama 与浏览器内 WebGPU 引擎的模型选择功能。
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-07 21:49:06
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-07 22:14:33
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\chat\ModelSelectorPopover.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved.
 */
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Cpu,
  LoaderCircle,
  Server,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  checkWebGPUSupport,
  fetchOllamaModels,
} from "../../core/utils/healthCheck";
import { mergeOllamaModels } from "../../core/providers/presets";

const CUSTOM_MODELS_STORAGE_KEY = "localagent-custom-ollama-models";

function loadCustomModels(): string[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_MODELS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export interface ModelSelectorPopoverProps {
  selectedEngine: "ollama" | "webgpu";
  selectedModel: string;
  isWebLLMReady: boolean;
  isWebLLMLoading: boolean;
  disabled: boolean;
  onSelectEngine: (engine: "ollama" | "webgpu", model: string) => void;
}

/**
 * 展示可用的 Ollama 与 WebGPU 模型及运行时就绪状态。
 * @param props 当前引擎状态、模型选择回调及禁用状态。
 * @returns 模型选择触发按钮及按需显示的弹出菜单。
 */
export const ModelSelectorPopover = memo(function ModelSelectorPopover({
  selectedEngine,
  selectedModel,
  isWebLLMReady,
  isWebLLMLoading,
  disabled,
  onSelectEngine,
}: ModelSelectorPopoverProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [ollamaStatus, setOllamaStatus] = useState({
    isAlive: false,
    localModels: [] as string[],
    loading: true,
  });
  const [customOllamaModels, setCustomOllamaModels] =
    useState<string[]>(loadCustomModels);
  const [customModelName, setCustomModelName] = useState("");
  const [webgpuStatus, setWebgpuStatus] = useState<{
    isSupported: boolean;
    reason?: string;
  }>({ isSupported: false });
  const [isCheckingWebGPU, setIsCheckingWebGPU] = useState(true);
  const [webGPUModels, setWebGPUModels] = useState<
    { model: string; vramRequiredMB?: number }[]
  >([]);
  const [isLoadingWebGPUModels, setIsLoadingWebGPUModels] = useState(false);
  const [webGPUModelsError, setWebGPUModelsError] = useState<string | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [popoverPosition, setPopoverPosition] = useState<{
    left: number;
    top: number;
  } | null>(null);
  const healthCheckId = useRef(0);
  const webGPUModelsRequest = useRef<Promise<void> | null>(null);
  const ollamaModels = mergeOllamaModels(
    ollamaStatus.localModels,
    customOllamaModels,
  );

  const loadWebGPUModels = () => {
    if (webGPUModels.length > 0 || webGPUModelsRequest.current) return;

    setIsLoadingWebGPUModels(true);
    setWebGPUModelsError(null);
    // 复用进行中的模型列表请求，避免重复打开菜单时重复加载。
    webGPUModelsRequest.current = import("@mlc-ai/web-llm")
      .then(({ ModelType, prebuiltAppConfig }) => {
        setWebGPUModels(
          prebuiltAppConfig.model_list
            .filter(
              (model) =>
                model.model_type === undefined ||
                model.model_type === ModelType.LLM,
            )
            .map((model) => ({
              model: model.model_id,
              vramRequiredMB: model.vram_required_MB,
            })),
        );
      })
      .catch((cause: unknown) => {
        setWebGPUModelsError(
          cause instanceof Error
            ? t("modelSelector.loadWebgpuError", { detail: cause.message })
            : t("modelSelector.loadWebgpuErrorGeneric"),
        );
      })
      .finally(() => {
        webGPUModelsRequest.current = null;
        setIsLoadingWebGPUModels(false);
      });
  };

  const refreshHealth = useCallback(async () => {
    const currentCheckId = ++healthCheckId.current;

    // 并行检测两个运行时，并且仅允许最新一次检测更新界面。
    const [webgpuResult, ollamaResult] = await Promise.all([
      checkWebGPUSupport(),
      fetchOllamaModels(),
    ]);

    if (currentCheckId !== healthCheckId.current) {
      return ollamaResult;
    }

    setWebgpuStatus(webgpuResult);
    setIsCheckingWebGPU(false);
    setOllamaStatus({
      isAlive: ollamaResult.isAlive,
      localModels: ollamaResult.models,
      loading: false,
    });
    return ollamaResult;
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  const beginHealthCheck = () => {
    setOllamaStatus((status) => ({ ...status, loading: true }));
    setIsCheckingWebGPU(true);
    void refreshHealth();
  };

  useEffect(() => {
    if (!errorMessage) return;
    const timeout = window.setTimeout(() => setErrorMessage(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [errorMessage]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !popoverRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const updatePopoverPosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const bounds = trigger.getBoundingClientRect();
      const menuWidth = 304;
      setPopoverPosition({
        left: Math.min(
          Math.max(8, bounds.left),
          Math.max(8, window.innerWidth - menuWidth - 8),
        ),
        top: bounds.bottom,
      });
    };

    updatePopoverPosition();
    window.addEventListener("resize", updatePopoverPosition);
    window.addEventListener("scroll", updatePopoverPosition, true);
    return () => {
      window.removeEventListener("resize", updatePopoverPosition);
      window.removeEventListener("scroll", updatePopoverPosition, true);
    };
  }, [isOpen]);

  const selectedIsOffline =
    (selectedEngine === "ollama" &&
      !ollamaStatus.loading &&
      !ollamaStatus.isAlive) ||
    (selectedEngine === "webgpu" &&
      !isCheckingWebGPU &&
      !webgpuStatus.isSupported);
  const triggerLabel = selectedModel
    ? `${t(`header.engines.${selectedEngine}`)} · ${selectedModel}`
    : t("header.selectModel");

  const handleOllamaSelect = (model: string) => {
    if (disabled) return;

    onSelectEngine("ollama", model);
    setIsOpen(false);
  };

  const handleAddCustomModel = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const model = customModelName.trim();
    if (!model || disabled) return;

    setCustomOllamaModels((models) => {
      const next = models.some(
        (existing) => existing.toLowerCase() === model.toLowerCase(),
      )
        ? models
        : [...models, model];
      try {
        window.localStorage.setItem(
          CUSTOM_MODELS_STORAGE_KEY,
          JSON.stringify(next),
        );
      } catch {
        // Ignore storage quota errors for optional custom model memory.
      }
      return next;
    });
    setCustomModelName("");
    handleOllamaSelect(model);
  };

  const handleReconnect = async () => {
    if (disabled) return;

    setErrorMessage(t("modelSelector.ollamaConnectionError"));
    setOllamaStatus((status) => ({ ...status, loading: true }));
    setIsCheckingWebGPU(true);
    const result = await refreshHealth();
    if (result.isAlive) {
      setErrorMessage(null);
    }
  };

  return (
    <div
      className="relative flex max-w-full min-w-0 shrink-0 select-none items-center gap-2 whitespace-nowrap"
      ref={popoverRef}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;

          if (!isOpen) {
            beginHealthCheck();
            loadWebGPUModels();
          }
          setIsOpen(!isOpen);
        }}
        className="liquid-glass-pill inline-flex h-8 max-w-full min-w-0 shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-xs font-medium text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        {!selectedModel || selectedIsOffline ? (
          <span
            className="size-2 shrink-0 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.75)]"
            aria-label={
              selectedModel
                ? t("header.status.offline")
                : t("header.selectModel")
            }
          />
        ) : selectedEngine === "ollama" && ollamaStatus.loading ? (
          <LoaderCircle
            className="size-3 shrink-0 motion-safe:animate-spin text-slate-300"
            aria-label={t("header.status.loading")}
          />
        ) : selectedEngine === "ollama" ? (
          <span
            className="size-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
            aria-label={t("header.status.ready")}
          />
        ) : isWebLLMLoading ? (
          <span
            className="size-2.5 shrink-0 motion-safe:animate-spin rounded-full border border-sky-300/30 border-t-sky-300"
            aria-label={t("header.status.loading")}
          />
        ) : isWebLLMReady ? (
          <span
            className="size-2 shrink-0 motion-safe:animate-pulse rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]"
            aria-label={t("header.status.ready")}
          />
        ) : (
          <span
            className="size-2 shrink-0 rounded-full bg-slate-500"
            aria-label={t("header.status.offline")}
          />
        )}
        <span
          className="min-w-0 max-w-[130px] flex-1 truncate sm:max-w-[190px]"
          translate="no"
        >
          {triggerLabel}
        </span>
        <ChevronDown
          className={`size-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen &&
        popoverPosition &&
        createPortal(
          <div
            className="fixed z-50"
            style={{
              left: popoverPosition.left,
              top: popoverPosition.top,
            }}
          >
            <div
              ref={menuRef}
              className="liquid-glass-elevated overscroll-contain absolute left-0 top-full z-50 mt-2 max-h-[70vh] w-[19rem] overflow-y-auto rounded-2xl p-2"
              role="listbox"
              aria-label={t("header.selectModel")}
            >
              {ollamaStatus.loading || isLoadingWebGPUModels ? (
                <p
                  className="flex items-center gap-2 px-2.5 py-2 text-xs text-slate-300"
                  aria-live="polite"
                >
                  <LoaderCircle
                    className="size-3.5 motion-safe:animate-spin text-sky-300"
                    aria-hidden="true"
                  />
                  {t("modelSelector.loadingModels")}
                </p>
              ) : ollamaStatus.localModels.length === 0 &&
                webGPUModels.length === 0 ? (
                <p
                  className="px-2.5 py-2 text-xs text-slate-400"
                  aria-live="polite"
                >
                  {t("modelSelector.presetsLoadedFallback")}
                </p>
              ) : null}

              <div className="px-2.5 pb-1.5 pt-1.5 text-[11px] font-medium text-slate-400">
                {t("modelSelector.localEndpoints")}
              </div>
              {ollamaStatus.loading && (
                <div className="flex items-center gap-2.5 px-2.5 py-2 text-xs text-slate-400">
                  <LoaderCircle
                    className="size-4 motion-safe:animate-spin"
                    aria-hidden="true"
                  />
                  {t("modelSelector.checkingOllama")}
                </div>
              )}
              {ollamaModels.map((model) => {
                const isSelected =
                  selectedEngine === "ollama" && selectedModel === model.name;

                return (
                  <button
                    key={model.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={disabled}
                    onClick={() => handleOllamaSelect(model.name)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 ${
                      isSelected
                        ? "bg-white/[0.11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                        : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                    }`}
                  >
                    <Server
                      className="size-4 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span className="flex-1 truncate" translate="no">
                      {model.name}
                    </span>
                    <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] text-slate-300">
                      {model.source === "local"
                        ? t("modelSelector.localBadge")
                        : model.source === "preset"
                          ? t("modelSelector.presetBadge")
                          : t("modelSelector.customBadge")}
                    </span>
                    {isSelected && (
                      <Check
                        className="size-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}

              {!ollamaStatus.loading && !ollamaStatus.isAlive && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => void handleReconnect()}
                  className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-amber-400/20 bg-amber-400/[0.08] px-2.5 py-2 text-left text-xs text-amber-200 transition-colors hover:bg-amber-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  <span>
                    {t("header.status.offline")} · {t("modelSelector.reconnect")}
                  </span>
                </button>
              )}

              <div className="mx-1.5 my-2 border-t border-white/10" />
              <div className="flex items-center gap-1.5 px-2.5 pb-1.5 pt-0.5 text-[11px] font-medium text-slate-400">
                <Sparkles
                  className="size-3.5 text-sky-300"
                  aria-hidden="true"
                />
                {t("modelSelector.inBrowserWebgpu")}
              </div>
              {isLoadingWebGPUModels ? (
                <div className="flex items-center gap-2.5 px-2.5 py-2 text-xs text-slate-400">
                  <LoaderCircle
                    className="size-4 motion-safe:animate-spin"
                    aria-hidden="true"
                  />
                  {t("modelSelector.loadingWebgpuModels")}
                </div>
              ) : webGPUModelsError ? (
                <p className="px-2.5 py-2 text-xs text-rose-300" role="alert">
                  {webGPUModelsError}
                </p>
              ) : webGPUModels.length === 0 ? (
                <p className="px-2.5 py-2 text-xs text-slate-400">
                  {t("modelSelector.noChatModels")}
                </p>
              ) : (
                webGPUModels.map((option) => {
                  const isSelected =
                    selectedEngine === "webgpu" &&
                    selectedModel === option.model;
                  const isDisabled =
                    disabled ||
                    !webgpuStatus.isSupported ||
                    (isWebLLMLoading &&
                      !(
                        selectedEngine === "webgpu" &&
                        selectedModel === option.model
                      ));

                  return (
                    <button
                      key={option.model}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={isDisabled}
                      title={
                        !webgpuStatus.isSupported
                          ? t("modelSelector.unsupportedWebgpu")
                          : isWebLLMLoading
                            ? t("modelSelector.modelSwitchDuringLoad")
                            : option.model
                      }
                      disabled={isDisabled}
                      onClick={() => {
                        onSelectEngine("webgpu", option.model);
                        setIsOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                        isDisabled
                          ? "cursor-not-allowed text-slate-600"
                          : isSelected
                            ? "cursor-pointer bg-sky-400/14 text-white shadow-[inset_0_1px_0_rgba(125,211,252,0.22)]"
                            : "cursor-pointer text-slate-300 hover:bg-white/[0.07] hover:text-white"
                      }`}
                    >
                      <Cpu
                        className={`size-4 shrink-0 ${
                          isDisabled ? "text-slate-600" : "text-slate-400"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="flex-1 truncate" translate="no">
                        {option.model}
                      </span>
                      {option.vramRequiredMB !== undefined && (
                        <span className="shrink-0 tabular-nums text-[10px] text-slate-400">
                          {(option.vramRequiredMB / 1024).toFixed(1)} GB
                        </span>
                      )}
                      {isSelected && (
                        <Check
                          className="size-4 shrink-0 text-sky-300"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })
              )}

              <form
                onSubmit={handleAddCustomModel}
                className="mt-2 flex gap-1.5 border-t border-white/10 px-1 pt-2.5"
              >
                <input
                  name="customModel"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={t("modelSelector.customModelPlaceholder")}
                  value={customModelName}
                  onChange={(event) => setCustomModelName(event.target.value)}
                  placeholder={t("modelSelector.customModelPlaceholder")}
                  disabled={disabled}
                  className="liquid-glass-input min-w-0 flex-1 rounded-xl px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={disabled || !customModelName.trim()}
                  className="liquid-glass-pill cursor-pointer rounded-xl px-3 py-1.5 text-xs font-medium text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {t("modelSelector.addModel")}
                </button>
              </form>

              {!ollamaStatus.loading &&
                ollamaStatus.localModels.length === 0 && (
                  <p className="px-2.5 pt-2 text-[11px] leading-relaxed text-slate-400">
                    {t("modelSelector.presetFallback")}
                  </p>
                )}

              {errorMessage && (
                <p
                  className="mt-2 border-t border-white/10 px-2.5 pt-2 text-xs text-rose-300"
                  role="alert"
                >
                  {errorMessage}
                </p>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
});
