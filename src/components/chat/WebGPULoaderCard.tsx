/*
 * @Description: 展示 WebGPU 模型初始化进度、错误信息与重试操作。
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-08 14:26:27
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-09 18:28:47
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\chat\WebGPULoaderCard.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */

import { Cpu, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import logo from "../../assets/logo.svg";

interface WebGPULoaderCardProps {
  progress: string;
  isLoading: boolean;
  onRetry: () => void;
  error?: string | null;
}

/**
 * 展示 WebGPU 模型加载进度、错误信息及重试操作。
 * @param props 运行进度、加载或错误状态及重试回调。
 * @returns 模型初始化状态卡片。
 */
export function WebGPULoaderCard({
  progress,
  isLoading,
  onRetry,
  error,
}: WebGPULoaderCardProps) {
  const { t } = useTranslation();
  const percentage = Math.min(
    100,
    Number(progress.match(/(\d+(?:\.\d+)?)\s*%/)?.[1] ?? (isLoading ? 8 : 0)),
  );

  return (
    <div className="flex min-h-[54vh] items-center justify-center px-4 py-8">
      <section
        aria-label={t("chat.webgpuInitLabel")}
        className="liquid-glass-elevated relative w-full max-w-xl overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-sky-400/14 blur-3xl"
        />
        <div className="relative">
          <div className="mb-6 flex items-center gap-2.5 border-b border-white/10 pb-4">
            <img src={logo} alt="" width={20} height={20} className="size-5" />
            <span className="text-xs font-medium tracking-wide text-slate-300">
              {t("chat.runtimeMonitor")}
            </span>
          </div>

          <div className="flex items-start gap-4">
            <div className="relative grid size-12 shrink-0 place-items-center">
              {isLoading && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 motion-safe:animate-ping rounded-2xl bg-sky-400/20"
                />
              )}
              <span className="absolute inset-0 rounded-2xl border border-sky-300/30 bg-sky-400/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_0_28px_rgba(56,189,248,0.2)]" />
              <Cpu
                className={`relative size-5 text-sky-200 ${
                  isLoading ? "motion-safe:animate-pulse" : ""
                }`}
                aria-hidden="true"
              />
              <Zap
                className="absolute -right-1 -top-1 size-3.5 motion-safe:animate-pulse fill-sky-300 text-sky-300"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-xs font-medium text-sky-300/90">
                {t("chat.localInference")}
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-tight text-slate-50">
                {t("chat.acceleratedEngineInitializing")}
              </h2>
              <p className="mt-1.5 break-words text-xs leading-5 text-slate-300/80">
                {progress || t("chat.waitingForRuntime")}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between text-xs font-medium">
              <span className="text-slate-400">{t("chat.modelDownload")}</span>
              <span className="tabular-nums text-sky-200">
                {percentage.toFixed(0)}%
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full border border-white/10 bg-black/40 p-0.5"
              role="progressbar"
              aria-label={t("chat.webgpuProgressLabel")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentage}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 shadow-[0_0_12px_rgba(56,189,248,0.65)] transition-[width] duration-200"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <p className="mt-3 break-words font-mono text-[11px] leading-5 text-slate-400">
              {progress || t("chat.waitingForRuntime")}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-400/25 bg-rose-950/45 px-3 py-2 text-xs text-rose-200"
            >
              {t("chat.webgpuInitError", { detail: error })}
            </p>
          )}

          <div className="liquid-glass-chamber mt-5 rounded-xl px-3.5 py-2.5 text-xs leading-5 text-slate-300/85">
            {t("chat.firstLoadNote")}
          </div>

          <button
            type="button"
            onClick={onRetry}
            disabled={isLoading}
            className="liquid-glass-cta mt-5 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-wait disabled:opacity-60"
          >
            <Cpu
              className={`size-4 ${isLoading ? "motion-safe:animate-spin" : ""}`}
              aria-hidden="true"
            />
            {isLoading ? t("chat.initializingModel") : t("chat.retryWebgpu")}
          </button>
        </div>
      </section>
    </div>
  );
}
