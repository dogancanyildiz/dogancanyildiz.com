"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { TechMark } from "@/components/ui/tech-mark";
import type { TechColumn, TechGroup } from "@/lib/tech-icons";
import type {
  TechStackColumn,
  TechStackData,
  TechStackEntry,
} from "@/lib/tech-stack";
import { cn } from "@/lib/utils";

export interface TechStackLabels {
  summary: string;
  columns: Record<TechColumn, string>;
  /** Small tag beside the column name: client, server, infra. */
  columnTags: Record<TechColumn, string>;
  /** Connector label drawn after a column, toward the next one. */
  edges: Partial<Record<TechColumn, string>>;
  groups: Record<TechGroup, string>;
  usedAlongside: string;
  noneSelected: string;
  clear: string;
  /** Count dependent strings, resolved on the server per technology. */
  perTech: Record<
    string,
    { usedIn: string; selected: string; heading: string }
  >;
}

type Box = { x: number; y: number; w: number; h: number };

/** A technology this many projects share gets the large button. */
const LARGE_FROM = 3;
/** Card width in px; the card shifts left when it would leave its column. */
const CARD_WIDTH = 260;

// Tailwind's md breakpoint: below it the card sits in the page flow.
const NARROW_QUERY = "(max-width: 767.98px)";
const subscribeNarrow = (onChange: () => void) => {
  const list = window.matchMedia?.(NARROW_QUERY);
  list?.addEventListener("change", onChange);
  return () => list?.removeEventListener("change", onChange);
};
const isNarrow = () => window.matchMedia?.(NARROW_QUERY).matches ?? false;
/** How far above the two buttons a line rises before it bends over. */
const LIFT = 90;

/**
 * Arc from one button centre to another: up, over and down. The control
 * points never go above the top of the graph, and a cubic stays inside the
 * hull of its points, so a line cannot leave the graph area.
 */
export function arc(
  from: { x: number; y: number },
  to: { x: number; y: number }
) {
  const lift1 = Math.max(from.y - LIFT, 0);
  const lift2 = Math.max(to.y - LIFT, 0);
  return `M ${from.x} ${from.y} C ${from.x} ${lift1}, ${to.x} ${lift2}, ${to.x} ${to.y}`;
}

const center = (box: Box) => ({ x: box.x + box.w / 2, y: box.y + box.h / 2 });

export function TechStackView({
  data,
  labels,
}: {
  data: TechStackData;
  labels: TechStackLabels;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [previewed, setPreviewed] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const canvas = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const columns = useRef(new Map<string, HTMLElement>());

  const techs = data.columns.flatMap((column) =>
    column.groups.flatMap((group) => group.techs)
  );
  const byName = new Map(techs.map((tech) => [tech.name, tech]));
  const active = byName.get(previewed ?? selected ?? "");
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);
  const chosen = selected ? byName.get(selected) : undefined;
  const near = new Set(active?.related.map((pair) => pair.name));

  // Boxes are measured, not computed, so the lines follow whatever the
  // layout does: wrapping, the single column below lg, a font swap.
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const measure = () => {
      const origin = element.getBoundingClientRect();
      const next: Record<string, Box> = {};
      const add = (key: string, node: HTMLElement) => {
        const rect = node.getBoundingClientRect();
        next[key] = {
          x: rect.left - origin.left,
          y: rect.top - origin.top,
          w: rect.width,
          h: rect.height,
        };
      };
      for (const [name, button] of buttons.current) add(name, button);
      for (const [id, column] of columns.current) add(`column:${id}`, column);
      setBoxes(next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  // Hand focus back to the technology that was picked before dropping the
  // selection: the close button unmounts and focus would fall to <body>.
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

  // Below md the card sits in the flow under its group (inline), so the
  // picked button and the dimmed rest stay visible above it.
  const renderCard = (
    tech: TechStackEntry,
    column: TechStackColumn,
    inline = false
  ) => {
    const own = boxes[tech.name];
    const area = boxes[`column:${column.id}`];
    // Start under the button, move left as far as the column needs.
    const shift =
      own && area ? Math.min(0, area.x + area.w - 8 - CARD_WIDTH - own.x) : 0;
    const projects = data.projects.filter((project) =>
      tech.projects.includes(project.slug)
    );
    return (
      // The padding bridges the gap under the button, so a pointer moving
      // into the card never leaves the list item and the preview holds.
      <div
        className={inline ? undefined : "absolute top-full z-[6] pt-2"}
        style={inline ? undefined : { left: shift, width: CARD_WIDTH }}
      >
        <section
          aria-label={labels.perTech[tech.name]?.heading}
          className="flex max-h-[340px] flex-col gap-2.5 rounded-[10px] border border-primary/50 bg-card/95 px-3.5 py-3 shadow-xl backdrop-blur-sm max-md:max-h-none max-md:shadow-none"
        >
          <div className="flex items-center gap-2">
            <TechMark
              iconPath={tech.iconPath}
              abbr={tech.abbr}
              className="size-[26px] border-primary/40 bg-primary/20 text-foreground"
            />
            <h3 className="text-[0.9rem] font-semibold text-foreground">
              {tech.name}
            </h3>
            <span className="text-xs text-muted-foreground">
              {labels.perTech[tech.name]?.usedIn}
            </span>
            {selected === tech.name ? (
              <button
                type="button"
                onClick={clearSelection}
                aria-label={labels.clear}
                className="ml-auto inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <ul className="grid gap-0.5 overflow-y-auto overscroll-contain">
            {projects.map((project) => (
              <li
                key={project.slug}
                className="flex items-baseline justify-between gap-2.5 border-t border-border py-1.5"
              >
                <Link
                  href={{
                    pathname: "/projects/[slug]",
                    params: { slug: project.slug },
                  }}
                  prefetch={false}
                  className="min-w-0 text-[0.8125rem] text-foreground no-underline decoration-primary hover:underline"
                >
                  {project.title}
                </Link>
                <small className="shrink-0 font-mono text-[0.7rem] text-muted-foreground tabular-nums">
                  {project.year}
                </small>
              </li>
            ))}
          </ul>
          {tech.related.length > 0 ? (
            <p className="text-xs leading-snug text-muted-foreground max-md:hidden">
              {labels.usedAlongside}:{" "}
              {tech.related.map((pair) => pair.name).join(", ")}
            </p>
          ) : null}
        </section>
      </div>
    );
  };

  const renderTech = (tech: TechStackEntry, column: TechStackColumn) => {
    const isSelected = selected === tech.name;
    const large = tech.count >= LARGE_FROM;
    const state = !active
      ? "rest"
      : active.name === tech.name
        ? "on"
        : near.has(tech.name)
          ? "near"
          : "off";
    return (
      <li
        key={tech.name}
        className="relative"
        // Preview on a real mouse only: a tap fires pointerenter too and
        // would leave a preview stuck over the selection.
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setPreviewed(tech.name);
        }}
        onPointerLeave={() => setPreviewed(null)}
      >
        <button
          ref={(node) => {
            if (node) buttons.current.set(tech.name, node);
            else buttons.current.delete(tech.name);
          }}
          type="button"
          aria-pressed={isSelected}
          data-state={state}
          onClick={() => setSelected(isSelected ? null : tech.name)}
          className={cn(
            "relative z-[4] inline-flex items-center gap-[7px] rounded-[8px] border bg-background py-[3px] pl-[3px] transition-[border-color,color,opacity,background-color] duration-200 hover:border-primary focus-visible:border-primary max-md:min-h-10",
            large
              ? "min-h-10 border-border-strong pr-3 text-[0.9375rem] font-semibold text-foreground"
              : "min-h-8 border-border pr-[9px] text-[0.8rem] text-muted-foreground hover:text-foreground",
            state === "on" && "border-primary bg-primary/15 text-foreground",
            state === "near" && "border-primary/55 text-foreground",
            state === "off" && "opacity-30"
          )}
        >
          <TechMark
            iconPath={tech.iconPath}
            abbr={tech.abbr}
            className={cn(
              "border-transparent bg-muted",
              large ? "size-8" : "size-[26px]",
              (state === "on" || state === "near") &&
                "bg-primary/25 text-foreground"
            )}
          />
          {tech.name}
          <span
            aria-hidden="true"
            className={cn(
              "font-mono tabular-nums",
              large
                ? "text-[0.8125rem] text-primary"
                : "text-[0.7rem] text-muted-foreground"
            )}
          >
            {tech.count}
          </span>
          <span className="sr-only">, {labels.perTech[tech.name]?.usedIn}</span>
        </button>
        {!narrow && active?.name === tech.name
          ? renderCard(tech, column)
          : null}
      </li>
    );
  };

  const from = active ? boxes[active.name] : undefined;

  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {labels.summary}
      </p>

      <div aria-live="polite" className="sr-only">
        {chosen ? (
          <>
            <p>{labels.perTech[chosen.name]?.selected}</p>
            {chosen.related.length > 0 ? (
              <p>
                {labels.usedAlongside}:{" "}
                {chosen.related.map((pair) => pair.name).join(", ")}
              </p>
            ) : null}
          </>
        ) : (
          <p>{labels.noneSelected}</p>
        )}
      </div>

      <div ref={canvas} className="relative pt-3 pb-6">
        <svg
          aria-hidden="true"
          // Above the group boxes, below the buttons (z-4): a line runs into
          // a button's edge instead of across its label. Off on phones, the
          // card alone carries the answer there.
          className="pointer-events-none absolute inset-0 z-[3] size-full overflow-visible max-md:hidden"
        >
          {active && from ? (
            <g key={active.name}>
              {active.related.map(({ name, shared }) => {
                const to = boxes[name];
                return to ? (
                  <path
                    key={name}
                    d={arc(center(from), center(to))}
                    pathLength={1}
                    className="stack-line"
                    style={{ strokeWidth: shared > 1 ? 3 : 2 }}
                  />
                ) : null;
              })}
            </g>
          ) : null}
        </svg>

        <div
          className="grid items-start gap-8 lg:grid-cols-[repeat(var(--columns),minmax(0,1fr))] lg:gap-11"
          style={{ "--columns": data.columns.length } as CSSProperties}
        >
          {data.columns.map((column, index) => {
            const edge =
              index < data.columns.length - 1
                ? labels.edges[column.id]
                : undefined;
            return (
              <section
                key={column.id}
                ref={(node) => {
                  if (node) columns.current.set(column.id, node);
                  else columns.current.delete(column.id);
                }}
                aria-labelledby={`stack-${column.id}`}
                className="relative grid gap-3.5 rounded-[14px] border border-dashed border-border-strong/70 px-4 pt-[30px] pb-[18px]"
              >
                <header className="absolute -top-[11px] left-3.5 flex items-baseline gap-2 bg-background px-2">
                  <h2
                    id={`stack-${column.id}`}
                    className="text-[0.9375rem] font-semibold text-foreground"
                  >
                    {labels.columns[column.id]}
                  </h2>
                  <small className="text-[0.7rem] text-primary">
                    {labels.columnTags[column.id]}
                  </small>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {column.count}
                  </span>
                </header>

                {edge ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-6 left-[50px] text-[0.65rem] tracking-wide text-muted-foreground lg:top-7 lg:-right-11 lg:bottom-auto lg:left-auto lg:w-11 lg:text-center"
                    >
                      {edge}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-8 left-10 h-8 w-px bg-linear-to-b from-border-strong to-primary lg:top-[46px] lg:-right-11 lg:bottom-auto lg:left-auto lg:h-px lg:w-11 lg:bg-linear-to-r"
                    />
                  </>
                ) : null}

                {column.groups.map((group) => (
                  <div
                    key={group.id}
                    className="grid gap-2 rounded-[10px] border border-border bg-card p-3"
                  >
                    <h3 className="text-[0.7rem] font-medium text-muted-foreground">
                      {labels.groups[group.id]}
                    </h3>
                    <ul className="flex flex-wrap gap-1.5">
                      {group.techs.map((tech) => renderTech(tech, column))}
                    </ul>
                    {narrow &&
                    active &&
                    group.techs.some((t) => t.name === active.name)
                      ? renderCard(active, column, true)
                      : null}
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
