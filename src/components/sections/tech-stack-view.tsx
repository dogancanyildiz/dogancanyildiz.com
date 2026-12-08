"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { TechMark } from "@/components/ui/tech-mark";
import type { TechLayer } from "@/lib/tech-icons";
import type { TechStackData, TechStackEntry } from "@/lib/tech-stack";
import { cn } from "@/lib/utils";

export interface TechStackLabels {
  summary: string;
  layers: Record<TechLayer, string>;
  usedAlongside: string;
  noneSelected: string;
  allProjects: string;
  clear: string;
  /** Count dependent strings, resolved on the server per technology. */
  perTech: Record<
    string,
    { usedIn: string; selected: string; heading: string }
  >;
}

type Point = { x: number; y: number };

/** Bigger buttons for the technologies most projects share. */
function sizeClass(count: number): string {
  if (count >= 3) return "min-h-11 px-3 text-base font-semibold";
  if (count === 2) return "min-h-10 px-2.5 text-sm font-medium";
  return "min-h-9 px-2 text-[0.8125rem]";
}

/**
 * S-shaped curve between two centres in different columns; two in the same
 * column get an arc bowed out to the right instead of a line through the
 * boxes between them.
 */
function curve(from: Point, to: Point): string {
  if (Math.abs(to.x - from.x) < 40) {
    const x = Math.max(from.x, to.x) + 40 + Math.abs(to.y - from.y) / 4;
    return `M ${from.x} ${from.y} C ${x} ${from.y}, ${x} ${to.y}, ${to.x} ${to.y}`;
  }
  const dir = to.x >= from.x ? 1 : -1;
  const bend = Math.max(Math.abs(to.x - from.x) / 2, 48);
  return `M ${from.x} ${from.y} C ${from.x + bend * dir} ${from.y}, ${to.x - bend * dir} ${to.y}, ${to.x} ${to.y}`;
}

export function TechStackView({
  data,
  labels,
}: {
  data: TechStackData;
  labels: TechStackLabels;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [previewed, setPreviewed] = useState<string | null>(null);
  const [centers, setCenters] = useState<Record<string, Point>>({});
  const canvas = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  const techs = data.layers.flatMap((layer) => layer.techs);
  const byName = new Map(techs.map((tech) => [tech.name, tech]));
  const active = byName.get(previewed ?? selected ?? "");
  const chosen = selected ? byName.get(selected) : undefined;

  // Centres are measured, not computed, so the lines follow whatever the
  // layout does: wrapping, the mobile single column, a font swap.
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const measure = () => {
      const box = element.getBoundingClientRect();
      const next: Record<string, Point> = {};
      for (const [name, button] of buttons.current) {
        const rect = button.getBoundingClientRect();
        next[name] = {
          x: rect.left - box.left + rect.width / 2,
          y: rect.top - box.top + rect.height / 2,
        };
      }
      setCenters(next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  // Hand focus back to the technology that was picked before dropping the
  // selection: the clear button unmounts and focus would fall to <body>.
  const clearSelection = () => {
    if (selected) buttons.current.get(selected)?.focus();
    setSelected(null);
  };
  const onEscape = useEffectEvent((event: KeyboardEvent) => {
    // A dialog or menu that already handled this Escape keeps it.
    if (event.key === "Escape" && !event.defaultPrevented) clearSelection();
  });

  useEffect(() => {
    if (!selected) return;
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [selected]);

  const projects = chosen
    ? data.projects.filter((project) => chosen.projects.includes(project.slug))
    : data.projects;

  const renderTech = (tech: TechStackEntry) => {
    const isSelected = selected === tech.name;
    const isLinked = active?.related.includes(tech.name) ?? false;
    const isActive = active?.name === tech.name;
    return (
      <li key={tech.name}>
        <button
          ref={(node) => {
            if (node) buttons.current.set(tech.name, node);
            else buttons.current.delete(tech.name);
          }}
          type="button"
          aria-pressed={isSelected}
          onClick={() => setSelected(isSelected ? null : tech.name)}
          // Preview on a real mouse only: a tap fires pointerenter too and
          // would leave a preview stuck over the selection.
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setPreviewed(tech.name);
          }}
          onPointerLeave={() => setPreviewed(null)}
          className={cn(
            "relative inline-flex items-center gap-2 rounded-lg border bg-card text-foreground transition-colors",
            sizeClass(tech.count),
            isActive || isSelected
              ? "border-primary bg-accent"
              : isLinked
                ? "border-primary/60"
                : "border-border-strong/60 hover:border-border-strong"
          )}
        >
          <TechMark
            iconPath={tech.iconPath}
            abbr={tech.abbr}
            className={cn(
              "size-6",
              (isActive || isLinked) && "border-primary/50 text-foreground"
            )}
          />
          {tech.name}
          <span
            aria-hidden="true"
            className="font-mono text-xs tabular-nums text-muted-foreground"
          >
            {tech.count}
          </span>
          <span className="sr-only">, {labels.perTech[tech.name]?.usedIn}</span>
        </button>
      </li>
    );
  };

  const from = active ? centers[active.name] : undefined;

  return (
    <div className="space-y-8">
      <p className="section-copy max-w-3xl text-sm">{labels.summary}</p>

      <div ref={canvas} className="relative">
        <svg
          aria-hidden="true"
          // No z-index: the positioned buttons come later in the source and
          // paint over the lines, so a line runs between boxes, not across.
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          {active && from ? (
            <g key={active.name}>
              {active.related.map((name) => {
                const to = centers[name];
                return to ? (
                  <path
                    key={name}
                    d={curve(from, to)}
                    pathLength={1}
                    className="stack-line"
                  />
                ) : null;
              })}
            </g>
          ) : null}
        </svg>

        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(var(--layers),minmax(0,1fr))]"
          style={{ "--layers": data.layers.length } as CSSProperties}
        >
          {data.layers.map((layer) => (
            <section
              key={layer.id}
              aria-labelledby={`layer-${layer.id}`}
              className="rounded-xl border border-dashed border-border-strong/50 p-3"
            >
              <h2
                id={`layer-${layer.id}`}
                className="mb-3 flex items-baseline gap-2 text-sm font-semibold"
              >
                {labels.layers[layer.id]}
                <span className="font-mono text-xs font-normal text-muted-foreground">
                  {layer.techs.length}
                </span>
              </h2>
              <ul className="flex flex-wrap gap-2">
                {layer.techs.map(renderTech)}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div aria-live="polite" className="min-w-0 space-y-1 text-sm">
            {chosen ? (
              <>
                <p className="font-medium text-foreground">
                  {labels.perTech[chosen.name]?.selected}
                </p>
                {chosen.related.length > 0 ? (
                  <p className="text-muted-foreground">
                    <span className="meta-label">{labels.usedAlongside}</span>{" "}
                    {chosen.related.join(", ")}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="text-muted-foreground">{labels.noneSelected}</p>
            )}
          </div>
          {chosen ? (
            <button
              type="button"
              onClick={clearSelection}
              className="tag-pill min-h-6 gap-1.5 normal-case tracking-normal transition-colors hover:border-primary/40 hover:text-primary"
            >
              <X className="size-3" aria-hidden="true" />
              {labels.clear}
            </button>
          ) : null}
        </div>

        <h2 className="text-lg font-semibold tracking-tight">
          {chosen ? labels.perTech[chosen.name]?.heading : labels.allProjects}
        </h2>
        <ul className="content-stack">
          {projects.map((project) => (
            <li
              key={project.slug}
              className="entry-tick relative rounded-lg px-2 py-3 sm:px-4"
            >
              <Link
                href={{
                  pathname: "/projects/[slug]",
                  params: { slug: project.slug },
                }}
                prefetch={false}
                className="font-semibold text-foreground no-underline transition-colors after:absolute after:inset-0 hover:text-primary"
              >
                {project.title}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
                <span className="font-mono tabular-nums">{project.year}</span>
                {" · "}
                {project.stack.join(", ")}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
