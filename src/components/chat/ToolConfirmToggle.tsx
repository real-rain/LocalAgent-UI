/*
 * @Description: 胶囊按钮组件，用于切换 Agent 工具执行模式
 * @Author: realrain☔ 1936648485@qq.com
 * @Date: 2026-10-13 21:37:45
 * @LastEditors: realrain☔ 1936648485@qq.com
 * @LastEditTime: 2026-10-13 21:40:55
 * @FilePath: \LocalAgent-UI\LocalAgent-UI\src\components\chat\ToolConfirmToggle.tsx
 * @X/Discord/✈️: 1936648485@qq.com ~~~~~~~~~~~~~~~~~~~~~~~ Blog：reallyrain.com
 * Copyright (c) 2026 by realrain, All Rights Reserved. 
 */
import { memo } from "react";
import { ShieldCheck, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";

export interface ToolConfirmToggleProps {
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}

/**
 * Switches between confirmation-before-tool-execution and automatic execution.
 */
export const ToolConfirmToggle = memo(function ToolConfirmToggle({
  checked,
  disabled,
  onChange,
}: ToolConfirmToggleProps) {
  const { t } = useTranslation();
  const label = checked
    ? t("chat.toolConfirmToggle.confirmationEnabled")
    : t("chat.toolConfirmToggle.automaticExecution");

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={
        checked
          ? t("chat.toolConfirmToggle.confirmationEnabledDescription")
          : t("chat.toolConfirmToggle.automaticExecutionDescription")
      }
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`liquid-glass-pill inline-flex h-8 shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked
          ? "!border-emerald-400/35 !bg-emerald-400/14 text-emerald-200 shadow-[inset_0_1px_0_rgba(167,243,208,0.28),0_6px_18px_-8px_rgba(16,185,129,0.4)] hover:!border-emerald-300/50 hover:!bg-emerald-400/20"
          : "!border-amber-400/35 !bg-amber-400/12 text-amber-200 shadow-[inset_0_1px_0_rgba(253,230,138,0.25),0_6px_18px_-8px_rgba(245,158,11,0.35)] hover:!border-amber-300/50 hover:!bg-amber-400/18"
      }`}
    >
      {checked ? (
        <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Zap className="size-3.5 shrink-0" aria-hidden="true" />
      )}
      {label}
    </button>
  );
});
