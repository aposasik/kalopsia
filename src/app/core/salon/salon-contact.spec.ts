import { contactLinks } from "./salon-contact";

describe("contactLinks", () => {
  it("builds call, Viber and WhatsApp links from one number", () => {
    const links = contactLinks("+302281000000");

    expect(links.call).toBe("tel:+302281000000");
    expect(links.viber).toBe("viber://chat?number=%2B302281000000");
    expect(links.whatsapp).toBe("https://wa.me/302281000000");
  });
});
