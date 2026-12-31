import { afterEach, describe, expect, it, vi } from "vitest";
import { OllamaProvider } from "./OllamaProvider";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("OllamaProvider", () => {
  it("sends a configured API key as a bearer token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(null, { status: 401, statusText: "Unauthorized" }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const provider = new OllamaProvider("http://localhost:11434", " cloud-key ");

    await expect(
      provider.chatStream("model", [{ role: "user", content: "Hello" }]).next(),
    ).rejects.toThrow(
      "401 Unauthorized: Ollama 接口鉴权失败，请检查模型权限或 API Key 配置。",
    );

    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({
      "Content-Type": "application/json",
      Authorization: "Bearer cloud-key",
    });
  });

  it("returns a clear authentication error for a JSON 401 response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          statusText: "Unauthorized",
        }),
      ),
    );

    await expect(
      new OllamaProvider()
        .chatStream("model", [{ role: "user", content: "Hello" }])
        .next(),
    ).rejects.toThrow(
      "401 Unauthorized: Ollama 接口鉴权失败，请检查模型权限或 API Key 配置。",
    );
  });

  it.each([
    { status: 403, statusText: "Forbidden", detail: "model access denied" },
    { status: 500, statusText: "Internal Server Error", detail: "upstream failed" },
  ])(
    "extracts API error details for HTTP $status failures",
    async ({ status, statusText, detail }) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify({ error: detail }), {
            status,
            statusText,
          }),
        ),
      );

      await expect(
        new OllamaProvider()
          .chatStream("model", [{ role: "user", content: "Hello" }])
          .next(),
      ).rejects.toThrow(`${status} ${statusText}: ${detail}`);
    },
  );

  it("stops streaming when parser triggers runaway closing-tag guard", async () => {
    const encoder = new TextEncoder();
    const lines = [
      JSON.stringify({ message: { content: "<think>step</think></think></think></think>ignored" } }),
      JSON.stringify({ message: { content: "should never be yielded" } }),
    ];
    let index = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (index < lines.length) {
          controller.enqueue(encoder.encode(`${lines[index++]}\n`));
        } else {
          controller.close();
        }
      },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(stream, { status: 200 })),
    );

    const chunks = [];
    for await (const chunk of new OllamaProvider().chatStream("model", [
      { role: "user", content: "Hello" },
    ])) {
      chunks.push(chunk);
    }

    expect(chunks).toEqual([{ type: "thought_delta", content: "step" }]);
  });
});
