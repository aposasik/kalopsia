import { isInAttendanceWindow } from "./attendance";

const NOW = new Date(2026, 11, 11, 12, 0);
const hoursFromNow = (hours: number): Date => new Date(NOW.getTime() + hours * 3_600_000);

describe("isInAttendanceWindow", () => {
  it("opens exactly 48 hours before the appointment", () => {
    expect(isInAttendanceWindow(hoursFromNow(48), NOW)).toBe(true);
    expect(isInAttendanceWindow(hoursFromNow(48.01), NOW)).toBe(false);
  });

  it("stays open until the appointment starts", () => {
    expect(isInAttendanceWindow(hoursFromNow(1), NOW)).toBe(true);
    expect(isInAttendanceWindow(hoursFromNow(0), NOW)).toBe(false);
    expect(isInAttendanceWindow(hoursFromNow(-2), NOW)).toBe(false);
  });
});
