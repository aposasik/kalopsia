import { isOpenAt } from "./open-now";

const HOURS = [{ weekday: 2, open: "10:00", close: "18:00" }];

describe("isOpenAt", () => {
  it("is open inside the hours of that weekday", () => {
    expect(isOpenAt(HOURS, new Date(2026, 11, 8, 12, 0))).toBe(true);
  });

  it("is closed at closing time and before opening", () => {
    expect(isOpenAt(HOURS, new Date(2026, 11, 8, 18, 0))).toBe(false);
    expect(isOpenAt(HOURS, new Date(2026, 11, 8, 9, 59))).toBe(false);
  });

  it("is closed on a day without hours", () => {
    expect(isOpenAt(HOURS, new Date(2026, 11, 7, 12, 0))).toBe(false);
  });
});
