/*
 * @Description: 提供聊天文本输入、PDF/TXT 上传、停止生成和本地知识库处理状态展示。
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-13 18:45:54
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-13 19:11:28
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\chat\ChatInput.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */

import {
  memo,
  useEffect,
  useRef,
  type ChangeEvent,
  type FormEvent,
  type RefObject,
} from "react";
import { ArrowUp, BookOpen, Paperclip, Square } from "lucide-react";

/**
 * 聊天输入区域当前展示的本地知识库处理状态。
 *
 * @remarks parsing 表示解析文档，embedding 表示生成向量，
 * retrieving 表示检索知识库，ready 表示文档已完成索引。
 */
export type KnowledgeStatus =
  | "parsing"
  | "embedding"
  | "ready"
  | "retrieving";

interface ChatInputProps {
  /** 当前输入框文本。 */
  value: string;
  /** 聊天文本框引用，供父组件控制焦点。 */
  inputRef: RefObject<HTMLTextAreaElement | null>;
  /** 输入框占位文案。 */
  placeholder: string;
  /** 是否禁用文本输入和提交。 */
  disabled: boolean;
  /** 当前是否允许提交消息。 */
  canSend: boolean;
  /** 当前是否正在流式生成（显示停止按钮）。 */
  isStreaming: boolean;
  /** 停止按钮的无障碍名称与提示文案。 */
  stopLabel: string;
  /** 是否禁用文件上传入口。 */
  uploadDisabled: boolean;
  /** 当前知识库处理状态；null 时不显示状态提示。 */
  knowledgeStatus: KnowledgeStatus | null;
  /** 知识库状态对应的本地化文案。 */
  knowledgeStatusText: string;
  /** 上传按钮和文件控件的无障碍名称。 */
  uploadLabel: string;
  /** 上传按钮的提示文案。 */
  uploadTitle: string;
  /** 本地知识库文档数量，用于显示入口角标。 */
  documentCount: number;
  /** 知识库管理按钮的无障碍名称和提示文案。 */
  knowledgeBaseLabel: string;
  knowledgeBaseTitle: string;
  /** 文本输入框的无障碍标签。 */
  messageLabel: string;
  /** 发送按钮的无障碍名称与提示文案。 */
  sendLabel: string;
  /** 输入文本变化时调用的回调。 */
  onChange: (value: string) => void;
  /** 表单提交时调用的回调。 */
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** 停止生成时调用的回调。 */
  onStop: () => void;
  /** 选择 PDF/TXT 文件后调用的回调。 */
  onUploadFile: (file: File) => void;
  /** 打开本地知识库管理面板。 */
  onOpenKnowledgeBase: () => void;
}

function resizeTextarea(textarea: HTMLTextAreaElement | null) {
  if (!textarea) return;

  textarea.style.height = "auto";
  textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
}

/**
 * 渲染消息输入框、文档上传入口、停止控制及知识库处理状态。
 */
export const ChatInput = memo(function ChatInput({
  value,
  inputRef,
  placeholder,
  disabled,
  canSend,
  isStreaming,
  stopLabel,
  uploadDisabled,
  knowledgeStatus,
  knowledgeStatusText,
  uploadLabel,
  uploadTitle,
  documentCount,
  knowledgeBaseLabel,
  knowledgeBaseTitle,
  messageLabel,
  sendLabel,
  onChange,
  onSubmit,
  onStop,
  onUploadFile,
  onOpenKnowledgeBase,
}: ChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    resizeTextarea(textareaRef.current);
  }, [value]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (file) onUploadFile(file);
    event.currentTarget.value = "";
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <form
        onSubmit={onSubmit}
        className="liquid-glass-elevated flex items-end gap-2 rounded-[26px] p-2 transition-[border-color,box-shadow] duration-200 focus-within:border-sky-300/35 focus-within:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_0_3px_rgba(56,189,248,0.14),0_28px_72px_-16px_rgba(0,0,0,0.82)]"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          className="hidden"
          aria-label={uploadLabel}
          disabled={uploadDisabled}
          onChange={handleFileChange}
        />
        <div className="mb-1 flex shrink-0 items-center gap-1 self-end pl-1">
          <button
            type="button"
            aria-label={uploadLabel}
            title={uploadTitle}
            disabled={uploadDisabled}
            onClick={() => fileInputRef.current?.click()}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-slate-300 transition-colors hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Paperclip className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={knowledgeBaseLabel}
            title={knowledgeBaseTitle}
            onClick={onOpenKnowledgeBase}
            className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-slate-300 transition-colors hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <BookOpen className="size-4" aria-hidden="true" />
            {documentCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-0.5 top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full border border-[#0b101d] bg-sky-400 px-1 text-[10px] font-semibold leading-none tabular-nums text-slate-950 shadow-[0_0_10px_rgba(56,189,248,0.65)]"
              >
                {documentCount}
              </span>
            )}
          </button>
        </div>
        <label className="sr-only" htmlFor="chat-input">
          {messageLabel}
        </label>
        <textarea
          id="chat-input"
          name="message"
          autoComplete="off"
          ref={(textarea) => {
            textareaRef.current = textarea;
            inputRef.current = textarea;
          }}
          value={value}
          onChange={(event) => {
            resizeTextarea(event.currentTarget);
            onChange(event.currentTarget.value);
          }}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              if (!isStreaming) {
                event.currentTarget.form?.requestSubmit();
              }
            }
          }}
          placeholder={placeholder}
          rows={1}
          disabled={disabled}
          className="min-h-[44px] max-h-[160px] min-w-0 flex-1 resize-none overflow-y-auto border-0 bg-transparent px-2 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-400/80 focus:outline-none focus:ring-0 disabled:opacity-55"
        />
        <div className="mb-1 shrink-0 self-end pr-1">
          {isStreaming ? (
            <button
              type="button"
              aria-label={stopLabel}
              title={stopLabel}
              onClick={onStop}
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-rose-300/40 bg-rose-500/25 text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_24px_-6px_rgba(244,63,94,0.55)] transition-[background-color,border-color,transform] hover:border-rose-300/65 hover:bg-rose-500/35 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
            >
              <Square className="size-3.5 fill-current" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              aria-label={sendLabel}
              title={sendLabel}
              disabled={!canSend}
              className="liquid-glass-cta grid size-10 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-not-allowed disabled:!border-white/10 disabled:!bg-white/[0.06] disabled:!bg-none disabled:text-slate-500 disabled:!shadow-none"
            >
              <ArrowUp className="size-4 stroke-[2.25]" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>
      {knowledgeStatus && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2 flex items-center gap-2 px-3 text-xs text-sky-200/85"
        >
          {knowledgeStatus !== "ready" && (
            <span
              className="size-2 motion-safe:animate-pulse rounded-full bg-sky-300 shadow-[0_0_8px_rgba(125,211,252,0.85)]"
              aria-hidden="true"
            />
          )}
          {knowledgeStatusText}
        </p>
      )}
    </div>
  );
});
