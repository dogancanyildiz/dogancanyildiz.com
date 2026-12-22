import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One line drawing per project without a screenshot, keyed by translationKey,
 * in a 320x140 box. Abstract on purpose: it hints at the subject and never
 * poses as the interface. Each has one part in the accent colour.
 */
export const PROJECT_MOTIFS: Record<string, ReactNode> = {
  // A load space filling up, the next box above its slot.
  "cargo-pilot": (
    <>
      <path
        className="opacity-50"
        d="M112 42L224.6 107L179.5 133L67 68ZM112 42L112 3L224.6 68L224.6 107M112 3L67 29L67 68"
      />
      <g className="fill-card">
        <path d="M112 16L145.8 35.5L145.8 61.5L123.3 74.5L89.5 55L89.5 29ZM89.5 29L123.3 48.5L145.8 35.5M123.3 48.5L123.3 74.5" />
        <path d="M89.5 36.8L123.3 56.3L123.3 74.5L100.7 87.5L67 68L67 49.8ZM67 49.8L100.7 69.3L123.3 56.3M100.7 69.3L100.7 87.5" />
        <path d="M145.8 27.7L168.3 40.7L168.3 74.5L145.8 87.5L123.3 74.5L123.3 40.7ZM123.3 40.7L145.8 53.7L168.3 40.7M145.8 53.7L145.8 87.5" />
        <path d="M123.3 56.3L145.8 69.3L145.8 87.5L123.3 100.5L100.7 87.5L100.7 69.3ZM100.7 69.3L123.3 82.3L145.8 69.3M123.3 82.3L123.3 100.5" />
      </g>
      <g className="stroke-primary">
        <path
          strokeDasharray="3 3"
          d="M168.3 87.5L190.8 100.5L168.3 113.5L145.8 100.5Z"
        />
        <path
          className="fill-card"
          d="M168.3 45.9L190.8 58.9L190.8 79.7L168.3 92.7L145.8 79.7L145.8 58.9ZM145.8 58.9L168.3 71.9L190.8 58.9M168.3 71.9L168.3 92.7"
        />
      </g>
    </>
  ),
  // A wireframe body over a ground grid, a camera on its orbit.
  hubit: (
    <>
      <path
        className="opacity-40"
        d="M160 60L102.8 93M160 60L217.2 93M169.5 65.5L112.4 98.5M150.5 65.5L207.6 98.5M179.1 71L121.9 104M140.9 71L198.1 104M188.6 76.5L131.4 109.5M131.4 76.5L188.6 109.5M198.1 82L140.9 115M121.9 82L179.1 115M207.6 87.5L150.5 120.5M112.4 87.5L169.5 120.5M217.2 93L160 126M102.8 93L160 126"
      />
      <circle className="fill-card" cx="160" cy="58" r="34" />
      <ellipse cx="160" cy="58" rx="34" ry="11" />
      <ellipse cx="160" cy="58" rx="14" ry="34" />
      <path d="M160 24v68" />
      <g className="stroke-primary">
        <path d="M121.9 45.400C98 53 82 63 84 72c3 13 45 14 88 5s76-27 73-40c-2-8-20-11-46-9" />
        <circle className="fill-primary" cx="84" cy="72" r="4" />
      </g>
    </>
  ),
  // Scattered messages gathering on one page.
  wikonya: (
    <>
      <path
        className="opacity-50"
        d="M84 26C140 26 150 58 196 58M56 62C120 62 140 68 196 68M96 92C140 92 150 78 196 78M64 120C130 120 150 88 196 88"
      />
      <g className="fill-card">
        <path d="M48 16h36v18H60l-6 6v-6h-6Z" />
        <path d="M24 52h32v18H36l-6 6v-6h-6Z" />
        <path d="M60 82h36v18H72l-6 6v-6h-6Z" />
        <path d="M28 110h36v18H40l-6 6v-6h-6Z" />
      </g>
      <g className="stroke-primary">
        <path className="fill-card" d="M196 18h58l18 18v86h-76Z" />
        <path d="M254 18v18h18M210 54h48M210 70h48M210 86h48M210 102h28" />
      </g>
    </>
  ),
  // A ticket with its stub behind a lock.
  "ticket-purchasing-system": (
    <>
      <path d="M48 28h138a10 10 0 0 0 20 0h66v84h-66a10 10 0 0 0-20 0H48Z" />
      <path strokeDasharray="4 5" d="M196 42v56" />
      <path className="opacity-50" d="M68 52h72M68 70h96M68 88h48" />
      <g className="stroke-primary">
        <path d="M225 66h28v22h-28ZM230 66v-7a9 9 0 0 1 18 0v7" />
        <path d="M239 74v6" />
      </g>
    </>
  ),
  // Separate scores and the average that runs through them.
  "gpa-calculator": (
    <>
      <path className="opacity-50" d="M48 122h224" />
      <path d="M76 122V74h32v48M144 122V34h32v88M212 122V56h32v66" />
      <g className="stroke-primary">
        <path strokeDasharray="5 5" d="M48 67.300h208" />
        <circle className="fill-primary" cx="262" cy="67.3" r="4" />
      </g>
    </>
  ),
};

interface ProjectMotifCoverProps {
  /** translationKey of the project. */
  projectKey: string;
  title: string;
  className?: string;
}

/** Decorative cover: the row beside it already says everything here. */
export function ProjectMotifCover({
  projectKey,
  title,
  className,
}: ProjectMotifCoverProps) {
  return (
    <div className={cn("project-motif-cover", className)} aria-hidden="true">
      <svg
        viewBox="0 0 320 140"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="min-h-0 w-full flex-1 [&_*]:[vector-effect:non-scaling-stroke]"
      >
        {PROJECT_MOTIFS[projectKey]}
      </svg>
      <span className="truncate text-sm font-semibold text-foreground">
        {title}
      </span>
    </div>
  );
}
