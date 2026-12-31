/*
 * @Description: 展示工具调用状态，以及可展开查看的参数与结果。
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-07 20:00:39
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-07 20:07:31
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\agent\ToolCallCard.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */
import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Loader2,
  Wrench,
} from "lucide-react";
import type { ToolCall } from "../../types/chat";

interface ToolCallCardProps {
  toolCall: ToolCall;
  onApprove?: (toolCallId: string) => void;
  onReject?: (toolCallId: string) => void;
}

/**
 * 展示工具执行状态及可选的详细信息。
 * @param props 要显示的工具调用数据。
 * @returns 工具调用状态卡片。
 */
export function ToolCallCard({
  toolCall,
  onApprove,
  onReject,
}: ToolCallCardProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(true);
  const [hasResponded, setHasResponded] = useState(false);
  const hasRespondedRef = useRef(false);
  const contentId = useId();

  const respond = (callback: (toolCallId: string) => void) => {
    if (hasRespondedRef.current) return;
    hasRespondedRef.current = true;
    setHasResponded(true);
    callback(toolCall.id);
  };

  let statusIcon;
  let statusText: string;
  let statusClassName: string;
  let accentBorderClass: string;

  switch (toolCall.status) {
    case "pending":
      statusIcon = (
        <span className="size-2 rounded-full bg-slate-400" aria-hidden="true" />
      );
      statusText = toolCall.name;
      statusClassName = "text-slate-300";
      accentBorderClass = "border-white/10";
      break;
    case "running":
    case "tool_executing":
      statusIcon = (
        <Loader2
          className="size-4 motion-safe:animate-spin text-sky-400"
          aria-hidden="true"
        />
      );
      statusText = t("chat.toolCall.executing", { name: toolCall.name });
      statusClassName = "text-sky-300";
      accentBorderClass = "border-sky-400/25";
      break;
    case "success":
    case "executed":
      statusIcon = (
        <Check className="size-4 text-emerald-400" aria-hidden="true" />
      );
      statusText = t("chat.toolCall.executed", { name: toolCall.name });
      statusClassName = "text-emerald-300";
      accentBorderClass = "border-emerald-400/20";
      break;
    case "awaiting_confirmation":
      statusIcon = (
        <span
          className="size-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
          aria-hidden="true"
        />
      );
      statusText = t("chat.toolCall.confirmationRequired", {
        name: toolCall.name,
      });
      statusClassName = "text-amber-200";
      accentBorderClass = "border-amber-400/30";
      break;
    case "failed":
    case "error":
      statusIcon = (
        <AlertTriangle className="size-4 text-rose-400" aria-hidden="true" />
      );
      statusText = t("chat.toolCall.failed", { name: toolCall.name });
      statusClassName = "text-rose-300";
      accentBorderClass = "border-rose-400/25";
      break;
    case "rejected":
      statusIcon = (
        <AlertTriangle className="size-4 text-amber-400" aria-hidden="true" />
      );
      statusText = t("chat.toolCall.rejected", { name: toolCall.name });
      statusClassName = "text-amber-300";
      accentBorderClass = "border-amber-400/25";
      break;
  }

  return (
    <section
      className={`liquid-glass-chamber overflow-hidden rounded-2xl font-mono text-xs ${accentBorderClass}`}
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-400">
          <Wrench className="size-3.5" aria-hidden="true" />
        </span>
        <span
          className={`flex min-w-0 flex-1 items-center gap-2 ${statusClassName}`}
        >
          {statusIcon}
          <span className="truncate font-medium">{statusText}</span>
        </span>
        <button
          type="button"
          className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          aria-label={
            isOpen
              ? t("chat.toolCall.collapseDetails")
              : t("chat.toolCall.expandDetails")
          }
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen((open) => !open)}
        >
          <ChevronDown
            className={`size-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {toolCall.status === "awaiting_confirmation" && onApprove && onReject && (
        <div className="flex justify-end gap-2 border-t border-white/10 bg-amber-400/[0.04] px-3.5 py-2.5">
          <button
            type="button"
            disabled={hasResponded}
            onClick={() => respond(onReject)}
            className="liquid-glass-pill cursor-pointer rounded-full px-3 py-1.5 font-sans text-xs font-medium text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("chat.toolCall.reject")}
          </button>
          <button
            type="button"
            disabled={hasResponded}
            onClick={() => respond(onApprove)}
            className="liquid-glass-cta cursor-pointer rounded-full px-3.5 py-1.5 font-sans text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("chat.toolCall.approve")}
          </button>
        </div>
      )}

      {isOpen && (
        <div id={contentId} className="space-y-3 border-t border-white/10 p-3.5">
          <div className="space-y-1.5">
            <h3 className="font-sans text-[11px] font-medium text-slate-400">
              {t("chat.toolCall.arguments")}
            </h3>
            <pre className="overflow-x-auto whitespace-pre-wrap break-words">
              <code className="block rounded-xl border border-white/[0.08] bg-black/35 p-2.5 text-xs text-slate-200">
                {JSON.stringify(toolCall.arguments, null, 2)}
              </code>
            </pre>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-sans text-[11px] font-medium text-slate-400">
              {t("chat.toolCall.result")}
            </h3>
            <pre className="overflow-x-auto whitespace-pre-wrap break-words">
              <code className="block rounded-xl border border-white/[0.08] bg-black/35 p-2.5 text-xs text-slate-200">
                {toolCall.result === undefined
                  ? t("chat.toolCall.noResult")
                  : JSON.stringify(toolCall.result, null, 2)}
              </code>
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}

export default ToolCallCard;
