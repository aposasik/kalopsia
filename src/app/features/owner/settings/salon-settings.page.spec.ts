import { checkService, toOpeningHours, toWeekRows } from "./salon-settings.page";

describe("salon settings helpers", () => {
  it("every day of the week gets a row; days without hours are closed", () => {
    const rows = toWeekRows([{ weekday: 2, open: "10:00", close: "18:00" }]);
    expect(rows).toHaveLength(7);
    expect(rows[0].dayName).toBe("Δευτέρα");
    expect(rows.filter((row) => row.isOpen).map((row) => row.weekday)).toEqual([2]);
  });

  it("only the open days go back to the database", () => {
    const rows = toWeekRows([{ weekday: 2, open: "10:00", close: "18:00" }]);
    rows[6] = { ...rows[6], isOpen: true, open: "11:00", close: "15:00" };
    expect(toOpeningHours(rows)).toEqual([
      { weekday: 2, open: "10:00", close: "18:00" },
      { weekday: 0, open: "11:00", close: "15:00" },
    ]);
  });

  it("a service without a name, with a wrong price or 0 minutes is stopped before saving", () => {
    const service = {
      id: "",
      name: "Χτένισμα",
      priceCents: 1500,
      durationMin: 30,
      depositRate: 0.3,
      byRequest: false,
      isActive: true,
    };
    expect(checkService(service)).toBeNull();
    expect(checkService({ ...service, name: " " })).not.toBeNull();
    expect(checkService({ ...service, priceCents: -1 })).not.toBeNull();
    expect(checkService({ ...service, durationMin: 0 })).not.toBeNull();
    expect(checkService({ ...service, depositRate: 1.5 })).not.toBeNull();
  });
});
