"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  TechStackView,
  type TechStackLabels,
} from "@/components/sections/tech-stack-view";
import type { TechStackData } from "@/lib/tech-stack";

export type ProjectsView = "list" | "stack";

export interface ProjectsViewsLabels {
  group: string;
  /** Query key that holds the view, localized: ?gorunum=stack, ?view=stack. */
  param: string;
  list: string;
  stack: string;
  techStack: TechStackLabels;
}

interface ProjectsViewsProps {
  /** The server rendered project list, shown for the default view. */
  list: ReactNode;
  stack: TechStackData;
  labels: ProjectsViewsLabels;
}

/**
 * List / Tech stack switch for the projects page.
 *
 * The page stays statically prerendered: the URL is read with
 * useSearchParams under a Suspense boundary, so the prerendered HTML carries
 * the list (the fallback) and the browser swaps in the view the query asks
 * for. Reading searchParams in the page itself would make the route dynamic.
 */
export function ProjectsViews(props: ProjectsViewsProps) {
  return (
    <Suspense fallback={<ViewsBody {...props} view="list" />}>
      <ViewsFromUrl {...props} />
    </Suspense>
  );
}

function ViewsFromUrl(props: ProjectsViewsProps) {
  const searchParams = useSearchParams();
  const key = props.labels.param;
  const view: ProjectsView =
    searchParams.get(key) === "stack" ? "stack" : "list";

  const select = (next: ProjectsView) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "stack") params.set(key, "stack");
    else params.delete(key);
    const query = params.toString();
    // replaceState syncs useSearchParams without a navigation or a new
    // history entry per toggle; the URL stays shareable.
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
    );
  };

  return <ViewsBody {...props} view={view} onSelect={select} />;
}

function ViewsBody({
  list,
  stack,
  labels,
  view,
  onSelect,
}: ProjectsViewsProps & {
  view: ProjectsView;
  onSelect?: (view: ProjectsView) => void;
}) {
  const options: [ProjectsView, string][] = [
    ["list", labels.list],
    ["stack", labels.stack],
  ];

  return (
    <div className="space-y-8">
      <div
        role="group"
        aria-label={labels.group}
        className="relative inline-grid grid-cols-2 rounded-full border border-border-strong bg-card/60 p-1"
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-accent transition-transform duration-300 ease-out motion-reduce:transition-none",
            view === "stack" && "translate-x-full"
          )}
        />
        {options.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => onSelect?.(value)}
            className="relative min-h-10 rounded-full px-5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground"
          >
            {label}
          </button>
        ))}
      </div>

      {view === "list" ? (
        list
      ) : (
        <TechStackView data={stack} labels={labels.techStack} />
      )}
    </div>
  );
}
