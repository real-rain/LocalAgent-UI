import { describe, expect, it } from "vitest";
import { wrapSandboxHtml } from "./sandboxTemplate";

describe("wrapSandboxHtml", () => {
  it("injects restrictive CSP blocking network connections and form actions", () => {
    const html = wrapSandboxHtml("<div>Hello</div>", "html");
    expect(html).toContain('http-equiv="Content-Security-Policy"');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("form-action 'none'");
    expect(html).toContain("object-src 'none'");
    expect(html).toContain("base-uri 'none'");
  });

  it("adds crossorigin and no-referrer attributes on React sandbox scripts", () => {
    const html = wrapSandboxHtml("export default function App() { return null; }", "react");
    expect(html).toContain("https://unpkg.com");
    expect(html).toContain('crossorigin="anonymous"');
    expect(html).toContain('referrerpolicy="no-referrer"');
    expect(html).toContain("connect-src 'none'");
  });
});
