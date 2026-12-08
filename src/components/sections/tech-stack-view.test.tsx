// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { arc, TechStackView } from "@/components/sections/tech-stack-view";
import { buildTechStack } from "@/lib/tech-stack";

vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
  }: {
    href: { params: { slug: string } };
    children: React.ReactNode;
  }) => <a href={`/projects/${href.params.slug}`}>{children}</a>,
}));

beforeAll(() => {
  // jsdom has no ResizeObserver; this one measures once on observe, which is
  // what the browser does too.
  globalThis.ResizeObserver = class {
    constructor(private readonly callback: ResizeObserverCallback) {}
    observe() {
      this.callback([], this);
    }
    unobserve() {}
    disconnect() {}
  };
});

afterEach(cleanup);

const data = buildTechStack([
  { slug: "alpha", title: "Alpha", year: 2025, stack: ["React", "Docker"] },
  { slug: "beta", title: "Beta", year: 2025, stack: ["React", "PHP"] },
  { slug: "gamma", title: "Gamma", year: 2026, stack: ["Docker"] },
]);

const perTech = Object.fromEntries(
  data.columns
    .flatMap((column) => column.groups)
    .flatMap((group) => group.techs)
    .map((tech) => [
      tech.name,
      {
        usedIn: `in ${tech.count}`,
        selected: `${tech.name} picked`,
        heading: `Using ${tech.name}`,
      },
    ])
);

function renderView() {
  return render(
    <TechStackView
      data={data}
      labels={{
        summary: "summary",
        columns: {
          frontend: "Frontend",
          backend: "Backend",
          devops: "DevOps",
        },
        columnTags: { frontend: "client", backend: "server", devops: "infra" },
        edges: { frontend: "HTTP", backend: "deploy" },
        groups: {
          framework: "Framework",
          language: "Language",
          mobile: "Mobile",
          ui: "UI",
          graphics: "3D",
          runtime: "Runtime",
          data: "Data",
          ai: "AI",
          other: "Other",
          infra: "Infra",
          ci: "CI",
          tools: "Tools",
          docs: "Docs",
        },
        usedAlongside: "Used alongside",
        noneSelected: "Nothing picked",
        clear: "Clear",
        perTech,
      }}
    />
  );
}

const techButton = (name: string) =>
  screen.getByRole("button", { name: new RegExp(`^${name}`) });
const projectTitles = () =>
  screen
    .queryAllByRole("link")
    .map((link) => link.textContent)
    .sort();
const stateOf = (name: string) => techButton(name).dataset.state;

describe("TechStackView", () => {
  it("lays the technologies out in columns and groups with a count each", () => {
    renderView();
    const columns = screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(columns).toEqual(["Frontend", "Backend", "DevOps"]);
    const groups = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(groups).toEqual(["Framework", "Runtime", "Infra"]);
    // The two connectors sit between the three columns.
    expect(screen.getByText("HTTP")).toBeTruthy();
    expect(screen.getByText("deploy")).toBeTruthy();
    expect(screen.getByText("client")).toBeTruthy();

    expect(techButton("React").textContent).toContain("2");
    expect(techButton("React").getAttribute("aria-pressed")).toBe("false");
    expect(stateOf("React")).toBe("rest");
    // No card, so no project links, until a technology is picked.
    expect(projectTitles()).toEqual([]);
    expect(screen.getByText("Nothing picked")).toBeTruthy();
  });

  it("opens the projects in a card, lights the co-used ones and draws a line to each", () => {
    const { container } = renderView();
    fireEvent.click(techButton("React"));

    expect(techButton("React").getAttribute("aria-pressed")).toBe("true");
    const card = screen.getByRole("region", { name: "Using React" });
    expect(projectTitles()).toEqual(["Alpha", "Beta"]);
    expect(card.textContent).toContain("Used alongside: Docker, PHP");
    expect(screen.getByText("React picked")).toBeTruthy();
    // React shares a project with Docker and with PHP, never with itself.
    expect(stateOf("React")).toBe("on");
    expect(stateOf("Docker")).toBe("near");
    expect(stateOf("PHP")).toBe("near");
    expect(container.querySelectorAll("path.stack-line")).toHaveLength(2);

    fireEvent.click(techButton("PHP"));
    expect(stateOf("Docker")).toBe("off");
    expect(projectTitles()).toEqual(["Beta"]);
  });

  it("previews on mouse hover only and keeps a pick when the mouse leaves", () => {
    renderView();
    const item = techButton("Docker").closest("li")!;

    fireEvent.pointerEnter(item, { pointerType: "touch" });
    expect(projectTitles()).toEqual([]);

    fireEvent.pointerEnter(item, { pointerType: "mouse" });
    expect(projectTitles()).toEqual(["Alpha", "Gamma"]);
    expect(techButton("Docker").getAttribute("aria-pressed")).toBe("false");
    // A preview has nothing to close.
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    fireEvent.pointerLeave(item);
    expect(projectTitles()).toEqual([]);

    fireEvent.click(techButton("Docker"));
    fireEvent.pointerLeave(item);
    expect(projectTitles()).toEqual(["Alpha", "Gamma"]);
  });

  it("clears the selection on Escape, on the close button and on a second press", () => {
    const { container } = renderView();

    fireEvent.click(techButton("Docker"));
    expect(projectTitles()).toEqual(["Alpha", "Gamma"]);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(projectTitles()).toEqual([]);
    expect(stateOf("Docker")).toBe("rest");
    expect(container.querySelectorAll("path.stack-line")).toHaveLength(0);

    fireEvent.click(techButton("PHP"));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(techButton("PHP").getAttribute("aria-pressed")).toBe("false");
    expect(projectTitles()).toEqual([]);

    fireEvent.click(techButton("PHP"));
    fireEvent.click(techButton("PHP"));
    expect(techButton("PHP").getAttribute("aria-pressed")).toBe("false");
  });

  it("returns focus to the picked technology instead of dropping it to body", () => {
    renderView();

    // Close button: it unmounts on click, so focus has to move first.
    fireEvent.click(techButton("PHP"));
    const clear = screen.getByRole("button", { name: "Clear" });
    clear.focus();
    fireEvent.click(clear);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(document.activeElement).toBe(techButton("PHP"));

    // Escape while focus sits on the close button.
    fireEvent.click(techButton("Docker"));
    screen.getByRole("button", { name: "Clear" }).focus();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(techButton("Docker").getAttribute("aria-pressed")).toBe("false");
    expect(document.activeElement).toBe(techButton("Docker"));
  });

  it("puts the card links right after the picked button in tab order", () => {
    renderView();
    fireEvent.click(techButton("React"));
    const item = techButton("React").closest("li")!;
    expect(item.querySelectorAll("a")).toHaveLength(2);
  });

  it("puts the card under its group on a narrow screen, so the pick stays in view", () => {
    vi.stubGlobal(
      "matchMedia",
      (query: string) =>
        ({
          matches: query.includes("max-width"),
          addEventListener() {},
          removeEventListener() {},
        }) as unknown as MediaQueryList
    );
    try {
      renderView();
      fireEvent.click(techButton("React"));
      const card = screen.getByRole("region", { name: "Using React" });
      expect(techButton("React").closest("li")!.contains(card)).toBe(false);
      // Same group box, right after the list of buttons.
      expect(card.closest("div")!.previousElementSibling?.tagName).toBe("UL");
      expect(projectTitles()).toEqual(["Alpha", "Beta"]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("leaves an Escape that something else already handled alone", () => {
    renderView();
    fireEvent.click(techButton("React"));
    const event = new KeyboardEvent("keydown", {
      key: "Escape",
      cancelable: true,
    });
    event.preventDefault();
    fireEvent(window, event);
    expect(techButton("React").getAttribute("aria-pressed")).toBe("true");
  });

  it("announces the selection through a live region", () => {
    renderView();
    fireEvent.click(techButton("PHP"));
    const status = screen.getByText("PHP picked").closest("[aria-live]");
    expect(status?.getAttribute("aria-live")).toBe("polite");
    expect(status?.textContent).toContain("React");
  });
});

describe("arc", () => {
  it("rises from both ends and never above the top of the graph", () => {
    expect(arc({ x: 10, y: 200 }, { x: 300, y: 150 })).toBe(
      "M 10 200 C 10 110, 300 60, 300 150"
    );
    // Near the top the lift stops at 0 instead of leaving the box.
    expect(arc({ x: 10, y: 30 }, { x: 300, y: 50 })).toBe(
      "M 10 30 C 10 0, 300 0, 300 50"
    );
  });
});
