// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ProjectsViews } from "@/components/sections/projects-views";

let query = "";
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useSearchParams: () => new URLSearchParams(query),
}));

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderViews() {
  return render(
    <ProjectsViews
      list={<p>list view</p>}
      stack={{ projects: [], layers: [], techCount: 0 }}
      labels={{
        group: "View",
        param: "gorunum",
        list: "List",
        stack: "Tech stack",
        techStack: {
          summary: "stack view",
          layers: {
            frontend: "",
            backend: "",
            data: "",
            devops: "",
            tools: "",
            other: "",
          },
          usedAlongside: "",
          noneSelected: "",
          allProjects: "",
          clear: "",
          perTech: {},
        },
      }}
    />
  );
}

const pressed = (name: string) =>
  screen.getByRole("button", { name }).getAttribute("aria-pressed");

describe("ProjectsViews", () => {
  it("defaults to the list", () => {
    query = "";
    renderViews();
    expect(screen.getByText("list view")).toBeTruthy();
    expect(pressed("List")).toBe("true");
    expect(pressed("Tech stack")).toBe("false");
  });

  it("opens the stack view from the localized query key", () => {
    query = "gorunum=stack";
    renderViews();
    expect(screen.getByText("stack view")).toBeTruthy();
    expect(pressed("Tech stack")).toBe("true");
  });

  it("writes the choice to the URL without a navigation", () => {
    const replace = vi.spyOn(window.history, "replaceState");
    query = "";
    renderViews();
    fireEvent.click(screen.getByRole("button", { name: "Tech stack" }));
    expect(replace).toHaveBeenLastCalledWith(null, "", "/?gorunum=stack");

    query = "gorunum=stack&x=1";
    cleanup();
    renderViews();
    fireEvent.click(screen.getByRole("button", { name: "List" }));
    expect(replace).toHaveBeenLastCalledWith(null, "", "/?x=1");
  });
});
