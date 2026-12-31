const DEFAULT_SESSION_TITLES = new Set([
  "",
  "新会话",
  "new chat",
  "new session",
]);

/**
 * 判断会话标题是否为空或旧版保存的默认占位标题（如“新会话”/“New Chat”）。
 */
export function isDefaultSessionTitle(title?: string | null): boolean {
  if (!title) return true;
  return DEFAULT_SESSION_TITLES.has(title.trim().toLowerCase());
}

/**
 * 将默认占位标题规范化为当前界面语言对应的本地化标题。
 */
export function formatSessionTitle(
  title: string | undefined | null,
  fallback: string,
): string {
  return isDefaultSessionTitle(title) ? fallback : title!.trim();
}
