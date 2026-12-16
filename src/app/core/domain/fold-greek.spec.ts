import { foldGreek } from "./fold-greek";

describe("foldGreek", () => {
  it("drops accents and lowers capitals, so «βασω» finds «Βάσω»", () => {
    expect(foldGreek("Βάσω")).toBe(foldGreek("ΒΑΣΩ"));
    expect(foldGreek("Βάσω")).toBe("βασω");
  });

  it("treats final ς like σ and keeps digits", () => {
    expect(foldGreek("Νίκος 6900")).toBe("νικοσ 6900");
  });
});
