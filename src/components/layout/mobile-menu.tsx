"use client";

import { useState } from "react";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SocialLinks } from "./social-links";
import { isNavItemActive, navItems } from "@/lib/nav";

export function MobileMenu() {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          // Hidden while open: the close button sits on the same spot.
          className="tap-target rounded-md data-[state=open]:opacity-0 lg:hidden"
          aria-label={t("nav.openMenu")}
        >
          <Menu className="size-4" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        {/* Starts below the h-16 header (top-16) instead of covering it, so
            the header (z-40) and its own trigger stay legible above the
            overlay while the panel is open. */}
        <Dialog.Overlay className="fixed inset-x-0 top-16 bottom-0 z-50 bg-background/85 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-background p-4 outline-none"
        >
          <Dialog.Title className="sr-only">{t("nav.menu")}</Dialog.Title>
          {/* Over the header trigger, centred in its h-16 row and on the
              .page-shell inset, so the panel needs no title row of its own. */}
          <Dialog.Close asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="tap-target fixed top-2.5 right-4 rounded-md sm:right-6"
              aria-label={t("nav.closeMenu")}
            >
              <X className="size-4" />
            </Button>
          </Dialog.Close>
          <ul className="flex flex-col">
            {navItems.map(({ href, key }) => {
              const isActive = isNavItemActive(pathname, href);
              return (
                <li
                  key={href}
                  className="border-b border-border last:border-b-0"
                >
                  <Dialog.Close asChild>
                    <Link
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      className="link-nav tap-target flex items-center py-3 text-lg"
                    >
                      {t(key)}
                    </Link>
                  </Dialog.Close>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 border-t border-border pt-3">
            {/* Every profile here, not only the two header marks: the sheet
                has a full row to spend and it is the phone's only reach to
                the About page profile list without a scroll. */}
            <SocialLinks
              profiles="all"
              githubLabel={t("footer.github")}
              linkedinLabel={t("footer.linkedin")}
              newTabHint={t("a11y.opensInNewTab")}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
