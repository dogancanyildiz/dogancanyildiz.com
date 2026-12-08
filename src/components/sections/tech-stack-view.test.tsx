// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TechStackView } from "@/components/sections/tech-stack-view";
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
  data.layers
    .flatMap((layer) => layer.techs)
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
        layers: {
          frontend: "Frontend",
          backend: "Backend",
          data: "Data",
          devops: "DevOps",
          tools: "Tools",
          other: "Other",
        },
        usedAlongside: "Used alongside",
        noneSelected: "Nothing picked",
        allProjects: "All projects",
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
    .getAllByRole("link")
    .map((link) => link.textContent)
    .sort();

describe("TechStackView", () => {
  it("shows every project and a count per technology at rest", () => {
    renderView();
    expect(projectTitles()).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(techButton("React").textContent).toContain("2");
    expect(techButton("React").getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByText("Nothing picked")).toBeTruthy();
  });

  it("filters the projects and draws a line per co-used technology", () => {
    const { container } = renderView();
    fireEvent.click(techButton("React"));

    expect(techButton("React").getAttribute("aria-pressed")).toBe("true");
    expect(projectTitles()).toEqual(["Alpha", "Beta"]);
    expect(screen.getByRole("heading", { name: "Using React" })).toBeTruthy();
    expect(screen.getByText("React picked")).toBeTruthy();
    // React shares a project with Docker and with PHP.
    expect(container.querySelectorAll("path.stack-line")).toHaveLength(2);
  });

  it("clears the selection on Escape, on the clear button and on a second press", () => {
    const { container } = renderView();

    fireEvent.click(techButton("Docker"));
    expect(projectTitles()).toEqual(["Alpha", "Gamma"]);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(projectTitles()).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(container.querySelectorAll("path.stack-line")).toHaveLength(0);

    fireEvent.click(techButton("PHP"));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(techButton("PHP").getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(techButton("PHP"));
    fireEvent.click(techButton("PHP"));
    expect(techButton("PHP").getAttribute("aria-pressed")).toBe("false");
  });

  it("returns focus to the picked technology instead of dropping it to body", () => {
    renderView();

    // Clear button: it unmounts on click, so focus has to move first.
    fireEvent.click(techButton("PHP"));
    const clear = screen.getByRole("button", { name: "Clear" });
    clear.focus();
    fireEvent.click(clear);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(document.activeElement).toBe(techButton("PHP"));

    // Escape while focus sits on the clear button.
    fireEvent.click(techButton("Docker"));
    screen.getByRole("button", { name: "Clear" }).focus();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(techButton("Docker").getAttribute("aria-pressed")).toBe("false");
    expect(document.activeElement).toBe(techButton("Docker"));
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
