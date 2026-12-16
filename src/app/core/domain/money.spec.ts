import { formatEuro, parseEuroToCents } from "./money";

describe("formatEuro", () => {
  it("writes cents the Greek way, with a comma", () => {
    expect(formatEuro(1250)).toBe("12,50 €");
  });

  it("keeps two decimals for whole euros", () => {
    expect(formatEuro(2000)).toBe("20,00 €");
  });
});

describe("parseEuroToCents", () => {
  it("reads the Greek comma and the dot the same way", () => {
    expect(parseEuroToCents("12,50")).toBe(1250);
    expect(parseEuroToCents("12.5")).toBe(1250);
    expect(parseEuroToCents("20")).toBe(2000);
  });

  it("refuses empty, negative and non-numbers", () => {
    expect(parseEuroToCents("")).toBeNull();
    expect(parseEuroToCents("-5")).toBeNull();
    expect(parseEuroToCents("δέκα")).toBeNull();
  });
});
