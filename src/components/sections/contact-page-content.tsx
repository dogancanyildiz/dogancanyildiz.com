import { Mail, MapPin, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ContactForm } from "@/components/sections/contact-form";
import { PageSection } from "@/components/layout/page-section";
import { PageHeader } from "@/components/ui/page-header";
import { WhatsAppIcon } from "@/components/ui/brand-icon";
import { NewTabHint } from "@/components/ui/new-tab-hint";
import {
  CONTACT_EMAIL_PUBLIC,
  PHONE_DISPLAY,
  WHATSAPP_NUMBER,
  whatsappHref,
} from "@/lib/site";
import { UMAMI_EVENT, outboundEvent, umamiEvent } from "@/lib/analytics-events";

export function ContactPageContent({
  breadcrumb,
}: {
  breadcrumb?: React.ReactNode;
}) {
  const t = useTranslations("contact");
  const tA11y = useTranslations("a11y");

  return (
    <PageSection>
      {breadcrumb}
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="space-y-6">
          <PageHeader as="h1" title={t("title")} description={t("intro")} />

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Mail
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="meta-label">{t("emailLabel")}</p>
                {/* The direct ways to reach the owner: full 44px targets. */}
                <a
                  href={`mailto:${CONTACT_EMAIL_PUBLIC}`}
                  className="link-action tap-target break-all"
                  {...outboundEvent(`mailto:${CONTACT_EMAIL_PUBLIC}`)}
                >
                  {CONTACT_EMAIL_PUBLIC}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="meta-label">{t("phoneLabel")}</p>
                <a
                  href={`tel:+${WHATSAPP_NUMBER}`}
                  className="link-action tap-target"
                >
                  {PHONE_DISPLAY}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <WhatsAppIcon
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="meta-label">{t("whatsappLabel")}</p>
                <a
                  href={whatsappHref(t("whatsappPrefill"))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-action tap-target"
                  {...umamiEvent(UMAMI_EVENT.whatsappClick, {
                    surface: "contact",
                  })}
                >
                  {t("whatsappAction")}
                  <NewTabHint text={tA11y("opensInNewTab")} />
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div>
                <p className="meta-label">{t("locationLabel")}</p>
                <p className="mt-2 text-sm text-foreground">{t("location")}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-6">
            <p className="meta-label">{t("trustTitle")}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("trustBody")}
            </p>
            {/* The trust block says where a message goes; the retention detail
              lives on the Privacy page, so the claim carries a way to check
              it instead of restating the page here. */}
            <Link href="/privacy" className="link-action tap-target">
              {t("privacyLink")}
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          {/* The reply promise belongs to the form, not to the privacy block it
            used to sit under: it is a commitment about the answer, not about
            what happens to the data. */}
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t("responseExpectation")}
          </p>
          <ContactForm />
        </div>
      </div>
    </PageSection>
  );
}
