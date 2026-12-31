import { afterEach, describe, expect, it, vi } from "vitest";
import { sanitizeMermaidSvg } from "./sanitizeMermaidSvg";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("sanitizeMermaidSvg", () => {
  it("parses Mermaid SVG using text/html so HTML5 <br> and &nbsp; inside foreignObject succeed", () => {
    const removedTags: string[] = [];
    const removedAttrs: string[] = [];

    const scriptEl = {
      tagName: "SCRIPT",
      attributes: [],
      remove: () => removedTags.push("script"),
      removeAttribute: () => undefined,
    };
    const linkEl = {
      tagName: "A",
      attributes: [
        { name: "onclick", value: "alert(1)" },
        { name: "href", value: "javascript:alert(1)" },
        { name: "class", value: "nodeLabel" },
      ],
      remove: () => undefined,
      removeAttribute: (name: string) => removedAttrs.push(name),
    };
    const foreignLabelEl = {
      tagName: "BR",
      attributes: [],
      remove: () => undefined,
      removeAttribute: () => undefined,
    };
    const svgEl = {
      tagName: "svg",
      attributes: [{ name: "viewBox", value: "0 0 100 100" }],
      querySelectorAll: () => [scriptEl, linkEl, foreignLabelEl],
      remove: () => undefined,
      removeAttribute: () => undefined,
    };

    const parseFromString = vi.fn().mockReturnValue({
      body: { querySelector: vi.fn().mockReturnValue(svgEl) },
    });
    vi.stubGlobal(
      "DOMParser",
      class {
        parseFromString = parseFromString;
      },
    );
    vi.stubGlobal("document", {
      importNode: vi.fn((node: unknown) => node),
    });

    const raw =
      '<svg><foreignObject><p>Line 1<br>&nbsp;Line 2</p><a onclick="alert(1)" href="javascript:alert(1)">x</a></foreignObject><script>alert(1)</script></svg>';
    const result = sanitizeMermaidSvg(raw);

    expect(parseFromString).toHaveBeenCalledWith(raw, "text/html");
    expect(result).toBe(svgEl);
    expect(removedTags).toEqual(["script"]);
    expect(removedAttrs).toEqual(["onclick", "href"]);
  });
});
