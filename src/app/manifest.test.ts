import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("manifest", () => {
  it("names the site and points at the icons the app directory serves", () => {
    const m = manifest();
    expect(m.start_url).toBe("/");
    expect(m.lang).toBe("tr");
    expect(m.icons?.map((i) => i.src)).toEqual([
      "/icon.png",
      "/apple-icon.png",
    ]);
  });
});
