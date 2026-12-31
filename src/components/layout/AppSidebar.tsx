/*
 * @Description: 侧边栏组件
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-09 18:56:43
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-09 18:58:36
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\layout\AppSidebar.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */
import {
  Download,
  FileJson,
  Mail,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { memo, useRef } from "react";
import aiSisterIcon from "../../assets/ai-sister.png";
import blogIcon from "../../assets/blog.png";
import githubIcon from "../../assets/GitHub.svg";
import logo from "../../assets/logo.svg";
import telegramIcon from "../../assets/telegram.svg";
import twitterIcon from "../../assets/tuite-copy.svg";
import { formatSessionTitle } from "../../core/utils/sessionTitle";
import type { Session } from "../../db/indexedDB";

type ExportFormat = "md" | "json";

interface AppSidebarProps {
  sessions: Session[];
  currentSessionId: string | null;
  isLoadingSessions: boolean;
  searchQuery: string;
  copyToast: string | null;
  isImportingBackup: boolean;
  onSearchChange: (query: string) => void;
  onNewChat: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onSwitchSession: (sessionId: string) => void;
  onExportSession: (sessionId: string, format: ExportFormat) => void;
  onDeleteSession: (sessionId: string) => void;
  onCopyContact: () => void;
  onCloseMobile?: () => void;
}

const CONTACT_EMAIL = "1936648485@qq.com";
const BLOG_URL = "https://reallyrain.com";
const SISTER_SITE_URL = "https://ai.reallyrain.com";

const AppSidebar = memo(function AppSidebar({
  sessions,
  currentSessionId,
  isLoadingSessions,
  searchQuery,
  copyToast,
  isImportingBackup,
  onSearchChange,
  onNewChat,
  onExportBackup,
  onImportBackup,
  onSwitchSession,
  onExportSession,
  onDeleteSession,
  onCopyContact,
  onCloseMobile,
}: AppSidebarProps) {
  const { t, i18n } = useTranslation();
  const backupInputRef = useRef<HTMLInputElement>(null);
  const normalizedSearch = searchQuery.trim().toLocaleLowerCase();
  const fallbackSessionTitle = t("sidebar.newSession");
  const filteredSessions = sessions.filter((session) =>
    formatSessionTitle(session.title, fallbackSessionTitle)
      .toLocaleLowerCase()
      .includes(normalizedSearch),
  );

  return (
    <aside className="liquid-glass-panel fixed inset-y-0 left-0 z-40 flex w-[min(18.5rem,calc(100vw-2.5rem))] shrink-0 flex-col rounded-r-3xl md:static md:z-auto md:w-72 md:rounded-3xl">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-xl border border-white/15 bg-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
            <img
              src={logo}
              alt={t("common.logoAlt")}
              width={20}
              height={20}
              className="size-5"
            />
          </span>
          <span
            className="bg-gradient-to-r from-slate-50 via-sky-200 to-blue-300 bg-clip-text text-sm font-semibold tracking-tight text-transparent"
            translate="no"
          >
            LocalAgent-UI
          </span>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t("sidebar.collapseSidebar")}
            className="grid size-8 cursor-pointer place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 md:hidden"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="p-3">
        <button
          type="button"
          onClick={onNewChat}
          className="liquid-glass-cta flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <Plus className="size-4 stroke-[2.25]" aria-hidden="true" />
          {t("sidebar.newChat")}
        </button>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="liquid-glass-pill flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <Download className="size-3.5" aria-hidden="true" />
            {t("sidebar.exportBackup")}
          </button>
          <button
            type="button"
            disabled={isImportingBackup}
            onClick={() => backupInputRef.current?.click()}
            className="liquid-glass-pill flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:cursor-wait disabled:opacity-50"
          >
            <Upload className="size-3.5" aria-hidden="true" />
            {isImportingBackup
              ? t("sidebar.importingBackup")
              : t("sidebar.importBackup")}
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            aria-label={t("sidebar.importBackup")}
            onChange={(event) => {
              const [file] = event.currentTarget.files ?? [];
              event.currentTarget.value = "";
              if (file) onImportBackup(file);
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between px-4 pb-2 pt-2">
        <h2 className="text-xs font-medium text-slate-400">
          {t("sidebar.recentSessions")}
        </h2>
        <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] tabular-nums text-slate-400">
          {filteredSessions.length}
        </span>
      </div>

      <label className="relative mx-3 mb-2.5 block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          name="sessionSearch"
          autoComplete="off"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t("sidebar.searchSessions")}
          aria-label={t("sidebar.searchSessions")}
          className="liquid-glass-input h-9 w-full rounded-full pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
      </label>

      <nav
        aria-label={t("sidebar.recentSessions")}
        className="overscroll-contain min-h-0 flex-1 space-y-1 overflow-y-auto px-2.5 pb-3"
      >
        {isLoadingSessions ? (
          <p className="px-3 py-4 text-xs text-slate-400">
            {t("sidebar.loadingSessions")}
          </p>
        ) : sessions.length === 0 ? (
          <p className="px-3 py-4 text-xs leading-5 text-slate-400">
            {t("sidebar.emptySessions")}
          </p>
        ) : filteredSessions.length === 0 ? (
          <p className="px-3 py-4 text-xs leading-5 text-slate-400">
            {t("sidebar.noSearchResults")}
          </p>
        ) : (
          filteredSessions.map((session) => {
            const isCurrent = session.id === currentSessionId;
            const displayTitle = formatSessionTitle(
              session.title,
              fallbackSessionTitle,
            );
            return (
              <div
                key={session.id}
                className={`group relative flex items-center gap-1 rounded-2xl border px-2.5 py-1.5 transition-[background-color,border-color,box-shadow] ${
                  isCurrent
                    ? "border-sky-300/25 bg-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] before:absolute before:inset-y-2.5 before:left-0.5 before:w-0.5 before:rounded-full before:bg-sky-300 before:shadow-[0_0_8px_rgba(125,211,252,0.85)] before:content-['']"
                    : "border-transparent hover:border-white/[0.08] hover:bg-white/[0.055]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSwitchSession(session.id)}
                  aria-current={isCurrent ? "page" : undefined}
                  className="min-w-0 flex-1 cursor-pointer rounded-xl px-1.5 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                >
                  <motion.span
                    key={displayTitle}
                    title={displayTitle}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.18 }}
                    className={`block max-w-[180px] truncate text-[13px] ${
                      isCurrent
                        ? "font-medium text-slate-50"
                        : "text-slate-300/90 group-hover:text-slate-100"
                    }`}
                  >
                    {displayTitle}
                  </motion.span>
                  <span className="mt-0.5 block tabular-nums text-[10px] text-slate-500">
                    {new Intl.DateTimeFormat(
                      i18n.resolvedLanguage ?? i18n.language,
                      { dateStyle: "medium" },
                    ).format(session.updatedAt)}
                  </span>
                </button>
                <div className="liquid-glass-elevated absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-xl p-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                  <button
                    type="button"
                    aria-label={`${t("sidebar.exportMarkdown")} ${displayTitle}`}
                    title={t("sidebar.exportMarkdown")}
                    onClick={(event) => {
                      event.stopPropagation();
                      onExportSession(session.id, "md");
                    }}
                    className="grid size-7 cursor-pointer place-items-center rounded-lg text-slate-300 transition-colors hover:bg-white/[0.1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${t("sidebar.exportJson")} ${displayTitle}`}
                    title={t("sidebar.exportJson")}
                    onClick={(event) => {
                      event.stopPropagation();
                      onExportSession(session.id, "json");
                    }}
                    className="grid size-7 cursor-pointer place-items-center rounded-lg text-slate-300 transition-colors hover:bg-white/[0.1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                  >
                    <FileJson className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${t("sidebar.delete")} ${displayTitle}`}
                    title={t("sidebar.delete")}
                    onClick={() => onDeleteSession(session.id)}
                    className="grid size-7 cursor-pointer place-items-center rounded-lg text-slate-300 transition-colors hover:bg-rose-500/20 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </nav>

      <div className="border-t border-white/[0.08] px-4 py-2.5">
        <p className="text-[11px] text-slate-400/80">
          {t("sidebar.localStorageNote")}
        </p>
      </div>

      <footer className="relative border-t border-white/10 bg-white/[0.02] p-3">
        {copyToast && (
          <p
            role="status"
            aria-live="polite"
            className="liquid-glass-elevated absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs text-slate-100"
          >
            {copyToast}
          </p>
        )}
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span
            aria-label={t("common.liveStatus")}
            className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
          />
          <span>{t("footer.createdBy")}</span>
        </div>
        <div className="mt-2 flex items-center gap-1">
          <a
            href="https://github.com/real-rain"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub: real-rain"
            title="GitHub: real-rain"
            className="group grid size-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <img
              src={githubIcon}
              alt=""
              width={16}
              height={16}
              className="size-4 brightness-0 invert opacity-65 transition-opacity group-hover:opacity-100"
            />
          </a>
          <a
            href="https://x.com/realrain___"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X: realrain___"
            title="X: realrain___"
            className="group grid size-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <img
              src={twitterIcon}
              alt=""
              width={16}
              height={16}
              className="size-4 brightness-0 invert opacity-65 transition-opacity group-hover:opacity-100"
            />
          </a>
          <a
            href="https://t.me/real_rain"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram: real_rain"
            title="Telegram: real_rain"
            className="group grid size-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <img
              src={telegramIcon}
              alt=""
              width={16}
              height={16}
              className="size-4 opacity-85 transition-opacity group-hover:opacity-100"
            />
          </a>
          <button
            type="button"
            aria-label={t("footer.copyContact", { email: CONTACT_EMAIL })}
            onClick={onCopyContact}
            className="group relative grid size-8 cursor-pointer place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <Mail className="size-4" aria-hidden="true" />
            <span className="liquid-glass-elevated pointer-events-none absolute bottom-full right-0 z-10 mb-2 hidden whitespace-nowrap rounded-full px-2.5 py-1 text-xs text-slate-100 group-hover:block group-focus-visible:block">
              {t("footer.copyContact", { email: CONTACT_EMAIL })}
            </span>
          </button>
          <a
            href={BLOG_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("footer.blogAria")}
            title={`${t("footer.blog")} · reallyrain.com`}
            className="group relative grid size-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <img
              src={blogIcon}
              alt=""
              width={16}
              height={16}
              className="size-4 rounded-[3px] object-contain opacity-85 transition-opacity group-hover:opacity-100"
            />
            <span className="liquid-glass-elevated pointer-events-none absolute bottom-full right-0 z-10 mb-2 hidden whitespace-nowrap rounded-full px-2.5 py-1 text-xs text-slate-100 group-hover:block group-focus-visible:block">
              {t("footer.blog")} · reallyrain.com
            </span>
          </a>
          <a
            href={SISTER_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("footer.sisterSiteAria")}
            title={`${t("footer.sisterSite")} · ai.reallyrain.com`}
            className="group relative grid size-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <img
              src={aiSisterIcon}
              alt=""
              width={16}
              height={16}
              className="size-4 rounded-[4px] object-contain opacity-85 transition-opacity group-hover:opacity-100"
            />
            <span className="liquid-glass-elevated pointer-events-none absolute bottom-full right-0 z-10 mb-2 hidden whitespace-nowrap rounded-full px-2.5 py-1 text-xs text-slate-100 group-hover:block group-focus-visible:block">
              {t("footer.sisterSite")} · ai.reallyrain.com
            </span>
          </a>
        </div>
      </footer>
    </aside>
  );
});

export default AppSidebar;
