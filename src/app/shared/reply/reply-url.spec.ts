import { ReplyChannels } from "../../core/data/request-gateway";
import { replyUrl } from "./reply-url";

describe("replyUrl", () => {
  it("WhatsApp: Greek mobile becomes 3069… and the text is encoded", () => {
    expect(replyUrl(ReplyChannels.WHATSAPP, "690 000 0001", "Γεια σας")).toBe(
      "https://wa.me/306900000001?text=%CE%93%CE%B5%CE%B9%CE%B1%20%CF%83%CE%B1%CF%82",
    );
  });

  it("a number that already has 0030 or +30 is not doubled", () => {
    expect(replyUrl(ReplyChannels.PHONE, "0030 6900000001", "")).toBe("tel:+306900000001");
    expect(replyUrl(ReplyChannels.PHONE, "+30 690-000-0001", "")).toBe("tel:+306900000001");
  });

  it("Viber opens forward with the text (no official link to a number)", () => {
    expect(replyUrl(ReplyChannels.VIBER, "6900000001", "Καλησπέρα")).toMatch(/^viber:\/\/forward\?text=/);
  });
});
