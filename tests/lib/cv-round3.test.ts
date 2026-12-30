import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const { existsSync, readFileSync } = vi.hoisted(() => ({
  existsSync: vi.fn(),
  readFileSync: vi.fn(),
}));

vi.mock("node:fs", () => ({ existsSync, readFileSync }));

afterEach(() => {
  vi.resetModules();
  existsSync.mockReset();
  readFileSync.mockReset();
});

async function loadCv() {
  return import("@/lib/cv");
}

describe("hasCv", () => {
  it("is true once the PDF for that locale is present at its own path", async () => {
    existsSync.mockReturnValue(true);
    const { hasCv } = await loadCv();

    expect(hasCv("tr")).toBe(true);
    expect(existsSync).toHaveBeenCalledWith(
      join(process.cwd(), "public", "cv", "dogancanyildiz-cv-tr.pdf")
    );

    expect(hasCv("en")).toBe(true);
    expect(existsSync).toHaveBeenCalledWith(
      join(process.cwd(), "public", "cv", "dogancanyildiz-cv-en.pdf")
    );
  });

  it("is false before the PDF has been delivered, so the download button never renders as a broken link", async () => {
    existsSync.mockReturnValue(false);
    const { hasCv } = await loadCv();

    expect(hasCv("tr")).toBe(false);
  });
});

describe("cvHref", () => {
  it("changes the link when the PDF changes, and only then", async () => {
    const { cvHref } = await loadCv();

    readFileSync.mockReturnValue(Buffer.from("first edition"));
    const first = cvHref("tr");
    expect(first).toMatch(/^\/cv\/dogancanyildiz-cv-tr\.pdf\?v=[0-9a-f]{8}$/);
    expect(readFileSync).toHaveBeenCalledWith(
      join(process.cwd(), "public", "cv", "dogancanyildiz-cv-tr.pdf")
    );
    expect(cvHref("tr")).toBe(first);

    readFileSync.mockReturnValue(Buffer.from("second edition"));
    expect(cvHref("tr")).not.toBe(first);
  });
});

describe("availableCvLocales", () => {
  it("lists the page locale first and the other edition after it", async () => {
    existsSync.mockReturnValue(true);
    const { availableCvLocales } = await loadCv();

    expect(availableCvLocales("tr")).toEqual(["tr", "en"]);
    expect(availableCvLocales("en")).toEqual(["en", "tr"]);
  });

  it("drops an edition whose file is missing instead of linking to a 404", async () => {
    existsSync.mockImplementation((path: string) =>
      String(path).endsWith("dogancanyildiz-cv-en.pdf")
    );
    const { availableCvLocales } = await loadCv();

    expect(availableCvLocales("tr")).toEqual(["en"]);
  });
});
