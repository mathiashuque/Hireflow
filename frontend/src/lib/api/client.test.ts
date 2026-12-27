import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiUnavailableError, apiRequest } from "./client";

afterEach(() => vi.unstubAllGlobals());

describe("an unreachable API", () => {
  it.each(["GET", "POST"] as const)("is reported as unavailable on %s", async (method) => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(apiRequest("/api/things", { method })).rejects.toBeInstanceOf(ApiUnavailableError);
  });
});
