/*
 * @Description: 本地知识库管理抽屉组件
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-13 21:28:14
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-13 21:33:02
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\chat\KnowledgeBaseDrawer.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileText,
  LoaderCircle,
  Trash2,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  getEmbeddingModelStatus,
  subscribeEmbeddingModelStatus,
} from "../../core/rag/embeddings";
import {
  clearKnowledgeBase,
  db,
  deleteDocument,
  getDocuments,
  type DocumentChunk,
  type DocumentWithChunkCount,
} from "../../db/indexedDB";

interface KnowledgeBaseDrawerProps {
  isOpen: boolean;
  documentCount: number;
  uploadDisabled?: boolean;
  onClose: () => void;
  onKnowledgeBaseChange: () => void;
  onUploadFile?: (file: File) => void;
}

function formatFileSize(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * 管理 IndexedDB 中的文档与向量切块。
 */
export function KnowledgeBaseDrawer({
  isOpen,
  documentCount,
  uploadDisabled = false,
  onClose,
  onKnowledgeBaseChange,
  onUploadFile,
}: KnowledgeBaseDrawerProps) {
  const { t, i18n } = useTranslation();
  const embeddingModel = useSyncExternalStore(
    subscribeEmbeddingModelStatus,
    getEmbeddingModelStatus,
    getEmbeddingModelStatus,
  );
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<DocumentWithChunkCount[]>([]);
  const [expandedDocumentId, setExpandedDocumentId] = useState<string | null>(
    null,
  );
  const [expandedChunks, setExpandedChunks] = useState<DocumentChunk[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [pendingClear, setPendingClear] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let isCurrent = true;
    void getDocuments()
      .then((result) => {
        if (isCurrent) {
          setDocuments(result);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (isCurrent) {
          setError(
            cause instanceof Error
              ? cause.message
              : t("rag.manager.loadFailed"),
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [isOpen, documentCount, t]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  async function refreshDocuments() {
    const result = await getDocuments();
    setDocuments(result);
    onKnowledgeBaseChange();
  }

  async function handleToggleDocument(documentId: string) {
    setError(null);
    if (expandedDocumentId === documentId) {
      setExpandedDocumentId(null);
      setExpandedChunks([]);
      return;
    }
    try {
      const chunks = await db.chunks
        .where("docId")
        .equals(documentId)
        .toArray();
      setExpandedChunks(chunks);
      setExpandedDocumentId(documentId);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : t("rag.manager.chunksFailed"),
      );
    }
  }

  async function handleDeleteDocument(document: DocumentWithChunkCount) {
    setError(null);
    try {
      await deleteDocument(document.id);
      if (expandedDocumentId === document.id) {
        setExpandedDocumentId(null);
        setExpandedChunks([]);
      }
      await refreshDocuments();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : t("rag.manager.deleteFailed"),
      );
    }
  }

  async function handleClearKnowledgeBase() {
    setIsClearing(true);
    setError(null);
    try {
      await clearKnowledgeBase();
      setExpandedDocumentId(null);
      setExpandedChunks([]);
      setPendingClear(false);
      await refreshDocuments();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : t("rag.manager.clearFailed"),
      );
    } finally {
      setIsClearing(false);
    }
  }

  const chunkCount = documents.reduce(
    (total, document) => total + document.chunkCount,
    0,
  );

  return (
    <AnimatePresence>
      {isOpen && [
        <motion.div
          key="knowledge-base-backdrop"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm"
          onMouseDown={onClose}
        />,
        <motion.section
          key="knowledge-base-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="knowledge-base-title"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="liquid-glass-elevated fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-xl flex-col rounded-l-3xl border-y-0 border-r-0"
        >
          <input
            ref={uploadInputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            className="hidden"
            aria-label={t("rag.upload")}
            disabled={uploadDisabled}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) onUploadFile?.(file);
              event.currentTarget.value = "";
            }}
          />
          <header className="shrink-0 border-b border-white/10 bg-white/[0.03] px-5 py-5 sm:px-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="knowledge-base-title"
                  className="flex items-center gap-2.5 text-lg font-semibold text-slate-50"
                >
                  <span className="grid size-8 place-items-center rounded-xl border border-sky-300/25 bg-sky-400/12 text-sky-200">
                    <BookOpen className="size-4" aria-hidden="true" />
                  </span>
                  {t("rag.manager.title")}
                </h2>
                <p className="mt-2 tabular-nums text-sm text-slate-300/80">
                  {t("rag.manager.summary", {
                    documents: documents.length,
                    chunks: chunkCount,
                  })}
                </p>
              </div>
              <button
                type="button"
                aria-label={t("common.close")}
                title={t("common.close")}
                onClick={onClose}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-slate-300 transition-colors hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div
              className="liquid-glass-chamber mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-xl px-3 py-2.5 text-xs"
              aria-live="polite"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-sky-200">
                <Zap className="size-3.5 text-amber-300" aria-hidden="true" />
                {t("rag.manager.embeddingEngine")}
              </span>
              <span
                className="break-all font-mono text-slate-200"
                translate="no"
              >
                {embeddingModel.modelId}
                {embeddingModel.dimension
                  ? ` (${embeddingModel.dimension}-dim)`
                  : ""}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                {embeddingModel.state === "loading" ? (
                  <>
                    <LoaderCircle
                      className="size-3 motion-safe:animate-spin text-amber-300"
                      aria-hidden="true"
                    />
                    <span className="motion-safe:animate-pulse">
                      {t("rag.manager.loadingVectorModel")}
                    </span>
                  </>
                ) : embeddingModel.state === "ready" ? (
                  <>
                    <span
                      className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
                      aria-hidden="true"
                    />
                    {t("rag.manager.readyWebWorker")}
                  </>
                ) : embeddingModel.state === "error" ? (
                  <>
                    <span
                      className="size-1.5 rounded-full bg-rose-400"
                      aria-hidden="true"
                    />
                    <span title={t("rag.manager.modelLoadFailed")}>
                      {t("rag.manager.modelLoadFailed")}
                    </span>
                  </>
                ) : (
                  <>
                    <Cpu
                      className="size-3 text-slate-400"
                      aria-hidden="true"
                    />
                    {t("rag.manager.modelNotInitialized")}
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {onUploadFile && (
                <button
                  type="button"
                  disabled={uploadDisabled}
                  onClick={() => uploadInputRef.current?.click()}
                  className="liquid-glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Upload className="size-3.5" aria-hidden="true" />
                  {t("rag.manager.uploadDocument")}
                </button>
              )}
              {documents.length > 0 && !pendingClear && (
                <button
                  type="button"
                  onClick={() => setPendingClear(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 transition-colors hover:border-rose-300/50 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  {t("rag.manager.clear")}
                </button>
              )}
            </div>

            {documents.length > 0 && pendingClear && (
              <div
                role="alertdialog"
                aria-label={t("rag.manager.confirmClear")}
                className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/30 bg-rose-950/45 p-3.5"
              >
                <p className="text-xs leading-5 text-rose-100">
                  {t("rag.manager.confirmClearMessage")}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingClear(false)}
                    className="liquid-glass-pill cursor-pointer rounded-full px-3 py-1.5 text-xs text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="button"
                    disabled={isClearing}
                    onClick={() => void handleClearKnowledgeBase()}
                    className="cursor-pointer rounded-full bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:opacity-50"
                  >
                    {isClearing
                      ? t("rag.manager.clearing")
                      : t("rag.manager.confirm")}
                  </button>
                </div>
              </div>
            )}
          </header>

          <div className="overscroll-contain min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            {error && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-rose-400/30 bg-rose-950/45 px-3.5 py-2.5 text-sm text-rose-200"
              >
                {error}
              </p>
            )}
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-300">
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin text-sky-300"
                  aria-hidden="true"
                />
                {t("common.loading")}
              </div>
            ) : documents.length === 0 ? (
              <div className="liquid-glass-chamber flex min-h-64 flex-col items-center justify-center rounded-2xl border-dashed border-white/15 px-6 py-10 text-center">
                <div className="mb-4 grid size-14 place-items-center rounded-2xl border border-sky-300/25 bg-sky-400/12 text-sky-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                  <BookOpen className="size-6" aria-hidden="true" />
                </div>
                <p className="max-w-sm text-sm leading-6 text-slate-300">
                  {t("rag.manager.empty")}
                </p>
                {onUploadFile && (
                  <button
                    type="button"
                    disabled={uploadDisabled}
                    onClick={() => uploadInputRef.current?.click()}
                    className="liquid-glass-cta mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Upload className="size-3.5" aria-hidden="true" />
                    {t("rag.manager.uploadDocument")}
                  </button>
                )}
              </div>
            ) : (
              <motion.ul layout className="space-y-3">
                <AnimatePresence initial={false}>
                  {documents.map((document, index) => {
                    const isExpanded = expandedDocumentId === document.id;
                    return (
                      <motion.li
                        key={document.id}
                        layout
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{
                          duration: 0.2,
                          delay: Math.min(index * 0.03, 0.18),
                        }}
                        className="liquid-glass-card overflow-hidden rounded-2xl"
                      >
                        <div className="flex items-start gap-3 p-4">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              void handleToggleDocument(document.id)
                            }
                            className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                          >
                            {isExpanded ? (
                              <ChevronDown
                                className="mt-0.5 size-4 shrink-0 text-sky-300"
                                aria-hidden="true"
                              />
                            ) : (
                              <ChevronRight
                                className="mt-0.5 size-4 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                            )}
                            <FileText
                              className="mt-0.5 size-4 shrink-0 text-slate-300"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block break-all text-sm font-medium text-slate-100">
                                {document.title}
                              </span>
                              <span className="mt-1 block tabular-nums text-xs leading-5 text-slate-400">
                                {formatFileSize(document.size)} ·{" "}
                                {t("rag.manager.chunkCount", {
                                  count: document.chunkCount,
                                })}
                                <br />
                                {new Intl.DateTimeFormat(
                                  i18n.resolvedLanguage ?? i18n.language,
                                  {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  },
                                ).format(document.uploadTime)}
                              </span>
                            </span>
                          </button>
                          <button
                            type="button"
                            aria-label={t("rag.manager.deleteDocument", {
                              title: document.title,
                            })}
                            title={t("rag.manager.delete")}
                            onClick={() => void handleDeleteDocument(document)}
                            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl text-slate-400 transition-colors hover:bg-rose-500/18 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              key="document-chunks"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{
                                duration: 0.22,
                                ease: "easeInOut",
                              }}
                              className="overflow-hidden border-t border-white/10 bg-black/25"
                            >
                              <div className="p-4">
                                {expandedChunks.length === 0 ? (
                                  <p className="text-xs text-slate-400">
                                    {t("rag.manager.noChunks")}
                                  </p>
                                ) : (
                                  <ul className="space-y-2">
                                    {expandedChunks.map((chunk, chunkIndex) => (
                                      <li
                                        key={chunk.id}
                                        className="liquid-glass-chamber rounded-xl p-3"
                                      >
                                        <div className="mb-2 flex items-center justify-between gap-3 text-[11px] font-medium text-sky-200/85">
                                          <span className="tabular-nums">
                                            {t("rag.manager.chunkNumber", {
                                              number: chunkIndex + 1,
                                            })}
                                          </span>
                                          <span className="inline-flex items-center gap-1 tabular-nums text-slate-400">
                                            <Check
                                              className="size-3 text-emerald-400"
                                              aria-hidden="true"
                                            />
                                            {t("rag.manager.vectorLength", {
                                              length: chunk.embedding.length,
                                            })}
                                          </span>
                                        </div>
                                        <p className="whitespace-pre-wrap break-words text-xs leading-5 text-slate-300">
                                          {Array.from(chunk.text)
                                            .slice(0, 120)
                                            .join("")}
                                          {Array.from(chunk.text).length > 120
                                            ? "…"
                                            : ""}
                                        </p>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>
        </motion.section>,
      ]}
    </AnimatePresence>
  );
}
