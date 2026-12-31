const BLOCKED_SVG_TAGS = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "audio",
  "video",
]);

/**
 * 使用 HTML5 解析器（text/html）解析 Mermaid 输出的 SVG 并进行纵深安全净化。
 *
 * 注意：不能使用 "image/svg+xml" 严格 XML 解析器，因为 Mermaid 在开启 htmlLabels 时
 * 会在 <foreignObject> 内输出 HTML5 语法（如未自闭合的 <br>、&nbsp; 等），
 * XML 解析器会直接产生 <parsererror> 导致所有流程图渲染失败。
 */
export function sanitizeMermaidSvg(rawSvg: string): SVGElement | null {
  const parsed = new DOMParser().parseFromString(rawSvg, "text/html");
  const svg = parsed.body.querySelector("svg");
  if (!svg) return null;

  const elements = [svg, ...Array.from(svg.querySelectorAll("*"))];
  for (const element of elements) {
    if (BLOCKED_SVG_TAGS.has(element.tagName.toLowerCase())) {
      element.remove();
      continue;
    }
    for (const attr of Array.from(element.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith("on")) {
        element.removeAttribute(attr.name);
        continue;
      }
      if (
        (name === "href" || name === "xlink:href" || name === "src") &&
        (value.startsWith("javascript:") ||
          value.startsWith("vbscript:") ||
          value.startsWith("data:text/html"))
      ) {
        element.removeAttribute(attr.name);
      }
    }
  }

  return document.importNode(svg, true) as unknown as SVGElement;
}
