import { cn } from "@/lib/utils";

interface TechMarkProps {
  /** Simple Icons path; without one the mark prints `abbr` in mono. */
  iconPath: string | null;
  abbr: string;
  className?: string;
}

/**
 * Single colour stand-in for a technology: the logo in currentColor, or a two
 * or three letter abbreviation. Takes the path as a prop so a client
 * component can render it without pulling the simple-icons table in.
 */
export function TechMark({ iconPath, abbr, className }: TechMarkProps) {
  return (
    <span className={cn("tech-mark", className)} aria-hidden="true">
      {iconPath ? (
        <svg viewBox="0 0 24 24" className="size-3.5">
          <path d={iconPath} fill="currentColor" />
        </svg>
      ) : (
        <span className="tech-mark-abbr">{abbr}</span>
      )}
    </span>
  );
}
