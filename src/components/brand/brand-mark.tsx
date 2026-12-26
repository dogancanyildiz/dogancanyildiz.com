/**
 * The DCY logotype, copied verbatim from the Figma file "DCY Kişisel Marka"
 * (page "01 · Logo", frame "Ana logo"); the viewBox crops that frame to the
 * mark. Do not redraw it here: change it in Figma and export again.
 *
 * One component covers both themes: the letters take currentColor and the
 * cursor takes the --primary token, which resolves to #007041 on the light
 * palette and #4fcc8d on the dark one. The letters are outlines, so no font
 * has to load before the mark is readable.
 */
export const BRAND_MARK = {
  viewBox: "217 70 296 100",
  aspectRatio: 296 / 100,
  letters:
    "M217 70H247C272 70 287 89 287 120C287 151 272 170 247 170H217V70ZM239 90V150H247C258 150 265 139 265 120C265 101 258 90 247 90H239ZM336 70C353 70 365 80 369 99L347 103C346 95 342 90 335 90C326 90 321 101 321 120C321 139 326 150 335 150C342 150 346 145 347 137L369 141C365 160 353 170 336 170C312 170 299 150 299 120C299 90 312 70 336 70ZM377 70H402L414 104L426 70H451L425 131V170H403V131L377 70Z",
  cursor: "M513 70H465V170H513V70Z",
};

interface BrandMarkProps {
  /** Rendered height in px; the width follows the viewBox ratio. */
  height?: number;
  className?: string;
  /**
   * "blink" animates the green block like a terminal cursor (CSS only, off
   * under prefers-reduced-motion). Default is steady: only the site header
   * blinks.
   */
  cursor?: "steady" | "blink";
}

export function BrandMark({
  height = 22,
  className,
  cursor = "steady",
}: BrandMarkProps) {
  return (
    <svg
      viewBox={BRAND_MARK.viewBox}
      height={height}
      width={Math.round(height * BRAND_MARK.aspectRatio * 100) / 100}
      // Decorative: the brand link is labelled by the name next to it, and a
      // title here would make a screen reader announce the mark twice.
      aria-hidden="true"
      focusable="false"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path fill="currentColor" fillRule="evenodd" d={BRAND_MARK.letters} />
      <path
        d={BRAND_MARK.cursor}
        className={
          cursor === "blink" ? "fill-primary brand-cursor" : "fill-primary"
        }
      />
    </svg>
  );
}
