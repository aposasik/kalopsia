import { salonOffset, salonParts, salonWallTime } from "./salon-time";

// Τα τεστ γράφουν στιγμές σε UTC («Z»), ώστε να περνούν σε υπολογιστή με οποιαδήποτε ζώνη ώρας.
describe("salon time (Europe/Athens)", () => {
  it("winter: 10:00 in Syros is 08:00 UTC", () => {
    expect(salonWallTime(2026, 10, 17, 10, 0).toISOString()).toBe("2026-11-17T08:00:00.000Z");
  });

  it("summer: 10:00 in Syros is 07:00 UTC", () => {
    expect(salonWallTime(2026, 6, 1, 10, 0).toISOString()).toBe("2026-07-01T07:00:00.000Z");
  });

  it("day overflow works like new Date(): 31 + 1 is the 1st of the next month", () => {
    expect(salonWallTime(2026, 11, 32, 0, 0).toISOString()).toBe("2026-12-31T22:00:00.000Z");
  });

  it("reads the Syros calendar: 22:30 UTC on Tuesday 17/11 is already Wednesday 18/11 00:30 there", () => {
    expect(salonParts(new Date("2026-11-17T22:30:00Z"))).toEqual({
      year: 2026,
      monthIndex: 10,
      day: 18,
      weekday: 3,
      hour: 0,
      minute: 30,
    });
  });

  it("gives the offset for the date pipe: +0200 in winter, +0300 in summer", () => {
    expect(salonOffset(new Date("2026-11-17T08:00:00Z"))).toBe("+0200");
    expect(salonOffset(new Date("2026-07-01T07:00:00Z"))).toBe("+0300");
  });
});
