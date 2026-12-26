import { describe, expect, it } from "vitest";

import { PHONE_DISPLAY, WHATSAPP_NUMBER, whatsappHref } from "./site";

describe("whatsappHref", () => {
  it("builds a wa.me chat link with the digits only number and encoded text", () => {
    expect(WHATSAPP_NUMBER).toMatch(/^\d+$/);
    expect(WHATSAPP_NUMBER).toBe("905318739400");
    expect(PHONE_DISPLAY.replace(/\D/g, "")).toBe(WHATSAPP_NUMBER);

    const href = whatsappHref("Hello, I am writing from your site.");
    expect(href.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=`)).toBe(
      true
    );
    expect(href).toContain(
      encodeURIComponent("Hello, I am writing from your site.")
    );
    expect(href).not.toContain("+90");
  });
});
