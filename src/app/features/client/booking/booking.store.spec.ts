import { TestBed } from "@angular/core/testing";

import { DemoSalonGateway, SERVICES, STYLISTS } from "../../../core/data/demo-salon";
import { SalonGateway } from "../../../core/data/salon-gateway";
import { salonParts, salonWallTime } from "../../../core/domain/salon-time";
import { BookingStore, DAYS_AHEAD, nextDays, openOn } from "./booking.store";

describe("BookingStore", () => {
  const [cut, color] = SERVICES;
  const [maria, nikos] = STYLISTS;
  // Σε ώρα Σύρου, ώστε τα τεστ να περνούν και σε υπολογιστή με άλλη ζώνη (π.χ. το GitHub Actions σε UTC).
  const tuesday = salonWallTime(2026, 10, 17, 0, 0); // Τρίτη 17/11/2026 (ο μήνας μετράει από το 0)
  const sunday = salonWallTime(2026, 10, 22, 0, 0);
  const hhmm = (date: Date): string => {
    const inSyros = salonParts(date);
    return `${inSyros.hour}:${String(inSyros.minute).padStart(2, "0")}`;
  };

  /** Store με το demo gateway, φορτωμένο σαν να είναι «σήμερα» η Τρίτη 17/11. */
  async function setup() {
    TestBed.configureTestingModule({
      providers: [BookingStore, { provide: SalonGateway, useClass: DemoSalonGateway }],
    });
    const store = TestBed.inject(BookingStore);
    await store.load(tuesday);
    return store;
  }

  it("load brings the price list and the next DAYS_AHEAD days", async () => {
    const store = await setup();
    expect(store.services().length).toBe(SERVICES.length);
    expect(store.days().length).toBe(DAYS_AHEAD);
    expect(store.days()[0]).toEqual(tuesday);
    expect(store.canConfirm()).toBe(false);
  });

  it("the deposit is 30% of the selected service", async () => {
    const store = await setup();
    store.selectService(color); // €40
    expect(store.depositCents()).toBe(1200);
  });

  it("first stylist, haircut, Tuesday (12-21): 12:00-14:00 is taken", async () => {
    const store = await setup();
    store.selectService(cut);
    await store.selectStylist(maria);
    store.selectDay(tuesday);
    const times = store.slots().map(hhmm);
    expect(times).not.toContain("12:00");
    expect(times).not.toContain("13:30");
    expect(times[0]).toBe("14:00");
    expect(times.at(-1)).toBe("20:30");
  });

  it("a 135-minute colour does not fit at 10:00 before a 12:00 booking (Wednesday 9-19)", async () => {
    const store = await setup();
    store.selectService(color);
    await store.selectStylist(maria);
    store.selectDay(salonWallTime(2026, 10, 18, 0, 0));
    const times = store.slots().map(hhmm);
    expect(times).toContain("9:30");
    expect(times).not.toContain("10:00");
    expect(times.at(-1)).toBe("16:30");
  });

  it("Sunday is closed: no slots", async () => {
    const store = await setup();
    store.selectService(cut);
    await store.selectStylist(nikos);
    store.selectDay(sunday);
    expect(store.slots()).toEqual([]);
  });

  it("changing the day clears the chosen slot", async () => {
    const store = await setup();
    store.selectService(cut);
    await store.selectStylist(nikos);
    store.selectDay(tuesday);
    store.selectSlot(store.slots()[0]);
    expect(store.canConfirm()).toBe(true);
    store.selectDay(salonWallTime(2026, 10, 18, 0, 0));
    expect(store.slot()).toBeNull();
    expect(store.canConfirm()).toBe(false);
  });

  it("a successful booking empties the choices", async () => {
    const store = await setup();
    store.selectService(cut);
    await store.selectStylist(nikos);
    store.selectDay(tuesday);
    store.selectSlot(store.slots()[0]); // 11:00
    const result = await store.book("Άννα Δοκιμή", "6900000001");
    expect(result.ok).toBe(true);
    expect(store.service()).toBeNull();
    expect(store.canConfirm()).toBe(false);
  });

  it('when someone else took the slot first: reason "taken" and the slot leaves the list', async () => {
    const store = await setup();
    store.selectService(cut);
    await store.selectStylist(nikos);
    store.selectDay(tuesday);
    const eleven = store.slots()[0];
    store.selectSlot(eleven);
    // Ένας άλλος πελάτης κλείνει την ίδια ώρα, πίσω από την πλάτη του store
    await TestBed.inject(SalonGateway).book({
      serviceId: cut.id,
      stylistId: nikos.id,
      start: eleven,
      name: "Βάσω Δοκιμή",
      phone: "6900000002",
    });

    const result = await store.book("Άννα Δοκιμή", "6900000001");
    expect(result).toEqual({ ok: false, reason: "taken" });
    expect(store.slot()).toBeNull();
    expect(store.slots().map(hhmm)).not.toContain("11:00");
    expect(store.service()).toEqual(cut); // οι υπόλοιπες επιλογές μένουν
  });

  // Ο τουρίστας: το κινητό του σε άλλη ζώνη ώρας. Οι στιγμές σε UTC («Z») για να μην εξαρτάται από τον υπολογιστή.
  describe("Syros time, wherever the phone is", () => {
    it("the days start at midnight in Syros (22:30 UTC on Tue 17/11 is already Wed 18/11 there)", () => {
      const [first, second] = nextDays(new Date("2026-11-17T22:30:00Z"), 2);
      expect(first.toISOString()).toBe("2026-11-17T22:00:00.000Z");
      expect(second.toISOString()).toBe("2026-11-18T22:00:00.000Z");
    });

    it("Wednesday 10:00-18:00 in Syros is 08:00-16:00 UTC in winter", () => {
      const wednesday = new Date("2026-11-17T22:00:00Z");
      const open = openOn([{ weekday: 3, open: "10:00", close: "18:00" }], wednesday);
      expect(open?.start.toISOString()).toBe("2026-11-18T08:00:00.000Z");
      expect(open?.end.toISOString()).toBe("2026-11-18T16:00:00.000Z");
    });
  });
});
