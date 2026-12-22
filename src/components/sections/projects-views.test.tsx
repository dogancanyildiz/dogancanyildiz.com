// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { ProjectsViews } from "@/components/sections/projects-views";

let query = "";
let prerendering = false;
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useSearchParams: () => {
    // What Next does in a static prerender: leave the boundary to the browser.
    if (prerendering) throw new Error("bail out to client rendering");
    return new URLSearchParams(query);
  },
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
  return render(viewsElement());
}

function viewsElement() {
  return (
    <ProjectsViews
      list={<p>list view</p>}
      stack={{ projects: [], columns: [], techCount: 0 }}
      labels={{
        group: "View",
        param: "gorunum",
        list: "List",
        stack: "Tech stack",
        techStack: {
          summary: "stack view",
          columns: { frontend: "", backend: "", devops: "" },
          columnTags: { frontend: "", backend: "", devops: "" },
          edges: {},
          groups: {
            framework: "",
            language: "",
            mobile: "",
            ui: "",
            graphics: "",
            runtime: "",
            data: "",
            ai: "",
            other: "",
            infra: "",
            ci: "",
            tools: "",
            docs: "",
          },
          usedAlongside: "",
          noneSelected: "",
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

  it("keeps the prerendered list in place when the browser takes over", async () => {
    query = "";
    prerendering = true;
    const container = document.createElement("div");
    container.innerHTML = renderToString(viewsElement());
    prerendering = false;
    document.body.append(container);
    const prerendered = container.querySelector("p");
    expect(prerendered?.textContent).toBe("list view");

    render(viewsElement(), {
      container,
      hydrate: true,
      onRecoverableError: () => {},
    });
    await waitFor(() => expect(container.querySelector("template")).toBeNull());
    expect(container.querySelector("p")).toBe(prerendered);
  });

  it("opens the stack view from the localized query key", () => {
    query = "gorunum=stack";
    renderViews();
    expect(screen.getByText("stack view")).toBeTruthy();
    expect(pressed("Tech stack")).toBe("true");
  });

  it("writes the choice to the URL and switches the view with it", () => {
    // Next syncs useSearchParams with replaceState; the stand-in does the same
    // by moving the mocked query to whatever URL the component wrote.
    const replace = vi
      .spyOn(window.history, "replaceState")
      .mockImplementation((_data, _unused, url) => {
        query = new URL(String(url), "http://localhost").search.slice(1);
      });
    query = "x=1";
    const { rerender } = renderViews();

    fireEvent.click(screen.getByRole("button", { name: "Tech stack" }));
    expect(replace).toHaveBeenLastCalledWith(null, "", "/?x=1&gorunum=stack");
    rerender(viewsElement());
    expect(screen.getByText("stack view")).toBeTruthy();
    expect(screen.queryByText("list view")).toBeNull();
    expect(pressed("Tech stack")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "List" }));
    expect(replace).toHaveBeenLastCalledWith(null, "", "/?x=1");
    rerender(viewsElement());
    expect(screen.getByText("list view")).toBeTruthy();
    expect(pressed("List")).toBe("true");
  });
});
