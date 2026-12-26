"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, type MouseEvent } from "react";
import { X } from "lucide-react";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import { outboundEvent } from "@/lib/analytics-events";

/**
 * How much room the trigger gets on the page. `sizes` follows the class, so
 * the optimizer is asked for the drawn width and not for the original.
 */
const SIZES = {
  compact: { box: "size-16", sizes: "64px" },
  badge: { box: "size-20 sm:size-24", sizes: "96px" },
  document: {
    box: "w-full",
    sizes: "(min-width: 1024px) 448px, 90vw",
  },
} as const;

export type CredentialPreviewSize = keyof typeof SIZES;

export interface CredentialPreviewProps {
  /** Official credential name, printed under the enlarged artwork. */
  name: string;
  src: string;
  /** Intrinsic size of the file, which both renders read for their box. */
  width: number;
  height: number;
  size: CredentialPreviewSize;
  /** Alt text for the thumbnail, "{name} badge" or "{name} certificate". */
  alt: string;
  /** Already interpolated: "Enlarge {name}" / "Büyüt: {name}". */
  enlargeLabel: string;
  closeLabel: string;
  verifyUrl?: string;
  /** Visible word on the link, "Verify" / "Doğrula". */
  verifyText?: string;
  /** Accessible name for that link, "Verify {name}" / "Doğrula: {name}". */
  verifyLabel?: string;
  /** The "a11y.opensInNewTab" string, resolved by the caller. */
  newTabHint: string;
}

/**
 * The artwork of a credential, as a button that opens the same file large
 * enough to read.
 *
 * At card size the issuer's mark is recognisable but the course name printed
 * inside a CCNA badge is not. The artwork is the one thing on the card a
 * visitor cannot get at any other way, so it becomes the control and the card
 * keeps its "Verify" link as the way out to the issuer.
 *
 * The overlay is the platform's own <dialog>, opened with showModal(). That
 * buys Escape, the inert background, the top layer above every stacking
 * context on the page and the focus trap without a line of key handling here.
 * What the element does not do on its own is what this component adds: the
 * backdrop is not a close button in the spec, and body scrolling still moves
 * behind the modal in every browser.
 *
 * Labels arrive as props rather than through useTranslations. This is the
 * only client component in the certificate section, and reading messages here
 * would pull the whole about namespace into the client bundle to print two
 * aria labels the server already knows.
 */
export function CredentialPreview({
  name,
  src,
  width,
  height,
  size,
  alt,
  enlargeLabel,
  closeLabel,
  verifyUrl,
  verifyText,
  verifyLabel,
  newTabHint,
}: CredentialPreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const open = useCallback(() => {
    dialogRef.current?.showModal();
    // showModal() is what locks the page: the scrollbar behind a top layer
    // element still responds to the wheel, so the modal would scroll the
    // About page underneath itself.
    document.body.style.overflow = "hidden";
  }, []);

  /**
   * Undo everything open() did. Idempotent, because it runs from both the
   * close event and the calls that close the dialog directly, and either one
   * may be the only one that happens.
   */
  const release = useCallback(() => {
    document.body.style.overflow = "";
    // Browsers restore focus to the invoker themselves, but only when the
    // invoker is still in the document and still focusable. Asking for it
    // explicitly costs nothing and makes the return testable.
    triggerRef.current?.focus();
  }, []);

  /**
   * Chrome drops the close event on the first close() that follows a close by
   * Escape: the dialog shuts, no event is dispatched, and a teardown wired
   * only to onClose never runs. That left the page locked at
   * overflow: hidden with no way back short of a reload, from a sequence as
   * ordinary as open, Escape, open, close. So the lock is released here, next
   * to the close() that earns it, and onClose stays for the Escape path,
   * which does fire.
   */
  const close = useCallback(() => {
    dialogRef.current?.close();
    release();
  }, [release]);

  // A dialog left open when the component unmounts would take the scroll lock
  // with it and leave the page unable to scroll.
  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  /**
   * The backdrop is painted by ::backdrop, which is not an element and cannot
   * be clicked; a click on it reports the dialog itself as the target. The
   * dialog carries no padding of its own for exactly this reason, so every
   * pixel of it that is not the inner panel is backdrop.
   */
  const handleDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      close();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={open}
        aria-label={enlargeLabel}
        className={`tap-target flex shrink-0 cursor-pointer items-center justify-center rounded-md active:bg-accent ${SIZES[size].box}`}
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={SIZES[size].sizes}
          quality={90}
          // Unframed on purpose: each badge PNG carries its own silhouette,
          // and a border would draw a box around shapes that are not boxes.
          className="h-auto max-h-full w-full rounded-md object-contain"
        />
      </button>

      <dialog
        ref={dialogRef}
        onClose={release}
        onClick={handleDialogClick}
        className="credential-dialog"
        aria-label={name}
      >
        <div className="credential-dialog-panel">
          {/* Above the artwork rather than floating over its top right
              corner: the badges are transparent PNGs and the CAPT scan is a
              white page, so an overlaid icon would sit on a different ground
              in every row and in every theme. */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={close}
              aria-label={closeLabel}
              className="tap-target -mr-2 -mt-2 flex cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground active:bg-accent"
            >
              <X className="size-4" />
            </button>
          </div>

          <Image
            src={src}
            alt={name}
            width={width}
            height={height}
            sizes="(min-width: 768px) 600px, 90vw"
            quality={90}
            // Half the pixel width at most, so a 600px badge stays sharp on 2x.
            style={{ maxWidth: width / 2 }}
            className="mx-auto h-auto w-full object-contain"
          />

          <p className="mt-4 text-sm leading-relaxed">{name}</p>

          {verifyUrl && verifyText ? (
            <a
              href={verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-action tap-target mt-1"
              {...outboundEvent(verifyUrl)}
            >
              {/* The repeated word "Verify"/"Doğrula" is what a sighted
                  reader sees; the accessible name is the sr-only span below,
                  which names the credential the way the row's own link does. */}
              <span aria-hidden="true">{verifyText}</span>
              <span className="sr-only">{verifyLabel ?? verifyText}</span>
              <NewTabHint text={newTabHint} />
            </a>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
