import { TestBed } from "@angular/core/testing";

import { ClientAppointmentStatuses, ClientGateway, LinkFailureReasons } from "../../../core/data/client-gateway";
import { DEMO_TAKEN_PHONE, DemoClientGateway } from "../../../core/data/demo-client-gateway";
import { AccountStages, canCancel, ClientAccountStore } from "./client-account.store";

describe("ClientAccountStore", () => {
  /** Store με το demo gateway, όπως στην εφαρμογή χωρίς Supabase. */
  function setup() {
    TestBed.configureTestingModule({
      providers: [{ provide: ClientGateway, useClass: DemoClientGateway }],
    });
    return TestBed.inject(ClientAccountStore);
  }

  /** Συνδέει και δίνει όνομα/κινητό, για τα τεστ που θέλουν έτοιμο λογαριασμό. */
  async function signedInStore() {
    const store = setup();
    await store.verifyCode("anna@example.com", DemoClientGateway.CODE);
    await store.saveProfile("Άννα Δοκιμή", "690 000 0001");
    return store;
  }

  it("without a session the stage is signed out", async () => {
    const store = setup();
    await store.refresh();
    expect(store.stage()).toBe(AccountStages.SIGNED_OUT);
  });

  it("a wrong code keeps the client signed out", async () => {
    const store = setup();
    expect(await store.verifyCode("anna@example.com", "000000")).toBe(false);
    expect(store.stage()).not.toBe(AccountStages.READY);
  });

  it("the right code asks for name and mobile the first time", async () => {
    const store = setup();
    await store.verifyCode("anna@example.com", DemoClientGateway.CODE);
    expect(store.stage()).toBe(AccountStages.NEEDS_PROFILE);
  });

  it("after the profile the appointments load: two upcoming, one past", async () => {
    const store = await signedInStore();
    expect(store.stage()).toBe(AccountStages.READY);
    expect(store.profile()?.phone).toBe("6900000001");
    expect(store.upcoming()).toHaveLength(2);
    expect(store.past()).toHaveLength(1);
  });

  it("I'll be there marks tomorrow's appointment as confirmed, but not the one in 3 days", async () => {
    const store = await signedInStore();
    const [tomorrow, inThreeDays] = [...store.upcoming()].sort((first, second) => first.start.getTime() - second.start.getTime());
    expect(await store.confirmAttendance(inThreeDays.id)).toBe(false);
    expect(await store.confirmAttendance(tomorrow.id)).toBe(true);
    const confirmed = store.upcoming().find((appointment) => appointment.id === tomorrow.id);
    expect(confirmed?.attendanceConfirmedAt).toBeInstanceOf(Date);
  });

  it("the care tip from the salon loads with the account", async () => {
    const store = await signedInStore();
    expect(store.careTip()).toContain("μάσκα");
  });

  it("a mobile that belongs to another card gives the phone_taken reason", async () => {
    const store = setup();
    await store.verifyCode("anna@example.com", DemoClientGateway.CODE);
    const result = await store.saveProfile("Άννα Δοκιμή", DEMO_TAKEN_PHONE);
    expect(result).toEqual({ ok: false, reason: LinkFailureReasons.PHONE_TAKEN });
    expect(store.stage()).toBe(AccountStages.NEEDS_PROFILE);
  });

  it("cancelling marks the upcoming appointment cancelled", async () => {
    const store = await signedInStore();
    const [next] = store.upcoming();
    expect(await store.cancel(next.id)).toBe(true);
    expect(store.upcoming()[0].status).toBe(ClientAppointmentStatuses.CANCELLED);
  });

  it("deleting the data signs the client out", async () => {
    const store = await signedInStore();
    expect(await store.deleteMyData()).toBe(true);
    expect(store.stage()).toBe(AccountStages.SIGNED_OUT);
    expect(store.appointments()).toEqual([]);
  });
});

describe("canCancel", () => {
  const now = new Date(2030, 0, 8, 10, 0);
  const base = {
    id: "a1",
    endsAt: new Date(2030, 0, 8, 12, 30),
    depositCents: 600,
    priceCents: 2000,
    serviceName: "Κούρεμα",
    stylistName: "Μαρία",
    attendanceConfirmedAt: null,
  };

  it("a future confirmed appointment can be cancelled", () => {
    const appointment = { ...base, start: new Date(2030, 0, 8, 12, 0), status: ClientAppointmentStatuses.CONFIRMED };
    expect(canCancel(appointment, now)).toBe(true);
  });

  it("a past one cannot", () => {
    const appointment = { ...base, start: new Date(2030, 0, 8, 9, 0), status: ClientAppointmentStatuses.CONFIRMED };
    expect(canCancel(appointment, now)).toBe(false);
  });

  it("an already cancelled one cannot", () => {
    const appointment = { ...base, start: new Date(2030, 0, 8, 12, 0), status: ClientAppointmentStatuses.CANCELLED };
    expect(canCancel(appointment, now)).toBe(false);
  });
});
