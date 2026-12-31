/*
 * @Description: 展示助手消息的推理内容与实时思考状态。
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-08 16:41:40
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-09 18:26:10
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\agent\ThoughtAccordion.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Brain, ChevronDown, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Message } from "../../types/chat";

interface ThoughtAccordionProps {
  message: Message;
}

/**
 * 展示助手消息中可展开的推理内容及生成耗时。
 * @param props 要显示推理内容和流式状态的消息。
 * @returns 思考面板；没有可展示内容时返回 null。
 */
export function ThoughtAccordion({ message }: ThoughtAccordionProps) {
  const { t } = useTranslation();
  const thoughtProcess = message.thoughtProcess ?? "";
  const isStreaming = message.status === "streaming";
  const isThinking = isStreaming && (message.isThinking ?? true);
  const hasThoughtProcess = Boolean(thoughtProcess.trim());
  const expandKey = `${message.id}:${isThinking}`;
  const [manualExpand, setManualExpand] = useState<{
    key: string;
    expanded: boolean;
  } | null>(null);
  const isExpanded =
    manualExpand?.key === expandKey ? manualExpand.expanded : isThinking;
  const [promptIndex, setPromptIndex] = useState(0);
  const [timing, setTiming] = useState<{
    messageId: string;
    elapsedSeconds: number;
  } | null>(null);
  const contentId = useId();

  useEffect(() => {
    if (!isThinking) return;

    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setTiming({
        messageId: message.id,
        elapsedSeconds: (Date.now() - startedAt) / 1000,
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [isThinking, message.id]);

  useEffect(() => {
    if (!isThinking || hasThoughtProcess) return;

    const timer = window.setInterval(() => {
      setPromptIndex((index) => (index + 1) % 3);
    }, 2400);

    return () => window.clearInterval(timer);
  }, [hasThoughtProcess, isThinking]);

  if (!isThinking && !hasThoughtProcess) return null;

  const elapsedSeconds =
    timing?.messageId === message.id ? timing.elapsedSeconds : null;

  if (!hasThoughtProcess) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="liquid-glass-chamber rounded-2xl border-indigo-400/25 p-3.5"
        aria-live="polite"
        aria-label={t("chat.agentDeepThinking")}
      >
        <div className="flex items-center gap-3">
          <span className="relative flex size-8 shrink-0 items-center justify-center rounded-xl border border-indigo-300/25 bg-indigo-400/12 text-indigo-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
            <Brain
              className="size-[17px] motion-safe:animate-pulse"
              aria-hidden="true"
            />
            <Loader2
              className="absolute -right-1 -top-1 size-3.5 motion-safe:animate-spin text-sky-300 drop-shadow-[0_0_6px_rgba(125,211,252,0.85)]"
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <div className="font-mono text-xs font-semibold tracking-wide text-indigo-100">
              {t("chat.deepThinking")}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={promptIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="mt-1 text-xs text-slate-300/75"
              >
                {t(`chat.thinkingPrompts.${promptIndex}`)}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="liquid-glass-chamber overflow-hidden rounded-2xl border-indigo-300/15 p-3.5 transition-colors hover:border-indigo-300/25"
    >
      <button
        type="button"
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
        aria-expanded={isExpanded}
        aria-controls={contentId}
        onClick={() =>
          setManualExpand({ key: expandKey, expanded: !isExpanded })
        }
      >
        <span className="relative flex size-8 shrink-0 items-center justify-center rounded-xl border border-indigo-300/25 bg-indigo-400/12 text-indigo-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
          <Brain className="size-[17px]" aria-hidden="true" />
          {isThinking && (
            <Loader2
              className="absolute -right-1 -top-1 size-3.5 motion-safe:animate-spin text-sky-300 drop-shadow-[0_0_6px_rgba(125,211,252,0.85)]"
              aria-hidden="true"
            />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-mono text-xs font-semibold tracking-wide text-indigo-100">
            {t("chat.thoughtProcess")}
          </span>
          {(isThinking || elapsedSeconds !== null) && (
            <span className="mt-0.5 block tabular-nums text-xs text-slate-400">
              {isThinking
                ? t("chat.thinkingElapsed", {
                    seconds: (elapsedSeconds ?? 0).toFixed(1),
                  })
                : t("chat.thoughtFor", {
                    seconds: (elapsedSeconds ?? 0).toFixed(1),
                  })}
            </span>
          )}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <motion.div
        id={contentId}
        initial={false}
        animate={{
          height: isExpanded ? "auto" : 0,
          opacity: isExpanded ? 1 : 0,
        }}
        transition={{ duration: 0.22, ease: "easeInOut" }}
        className="overflow-hidden"
        aria-hidden={!isExpanded}
      >
        <div className="mt-3 border-t border-white/10 pt-3 font-mono text-xs leading-relaxed text-slate-300/85">
          <span className="whitespace-pre-wrap break-words">
            {thoughtProcess}
          </span>
          {isThinking && (
            <span className="ml-0.5 inline-block h-3 w-1 motion-safe:animate-pulse rounded-sm bg-sky-300/80 align-middle" />
          )}
        </div>
      </motion.div>
    </motion.section>
  );
}

export default ThoughtAccordion;
