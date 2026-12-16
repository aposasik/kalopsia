import { TestBed } from "@angular/core/testing";

import { LinkFailureReasons } from "./client-gateway";
import { SUPABASE } from "./supabase";
import { SupabaseClientGateway } from "./supabase-client-gateway";

/** Ψεύτικος client: κάθε rpc απαντά από τον πίνακα answers. Θυμάται με τι τον κάλεσαν. */
function fakeClient(answers: Record<string, { data: unknown; error: { code: string; message: string } | null }>) {
  const calls: { functionName: string; args: unknown }[] = [];
  return {
    calls,
    rpc: async (functionName: string, args?: unknown) => {
      calls.push({ functionName, args });
      return answers[functionName] ?? { data: null, error: null };
    },
  };
}

function setup(client: ReturnType<typeof fakeClient>) {
  TestBed.configureTestingModule({
    providers: [SupabaseClientGateway, { provide: SUPABASE, useValue: client }],
  });
  return TestBed.inject(SupabaseClientGateway);
}

describe("SupabaseClientGateway", () => {
  it("KP011 from link_my_client means the mobile belongs to another card", async () => {
    const gateway = setup(fakeClient({ link_my_client: { data: null, error: { code: "KP011", message: "taken" } } }));
    expect(await gateway.linkProfile("Άννα", "6900000001")).toEqual({
      ok: false,
      reason: LinkFailureReasons.PHONE_TAKEN,
    });
  });

  it("a successful link reads the profile back", async () => {
    const profile = { id: "c1", name: "Άννα", phone: "6900000001", email: "anna@example.com" };
    const client = fakeClient({
      link_my_client: { data: "c1", error: null },
      my_profile: { data: [profile], error: null },
    });
    const gateway = setup(client);
    expect(await gateway.linkProfile("Άννα", "690 000 0001")).toEqual({ ok: true, profile });
    expect(client.calls[0]).toEqual({ functionName: "link_my_client", args: { p_name: "Άννα", p_phone: "690 000 0001" } });
  });

  it("turns my_appointments rows into the app model", async () => {
    const gateway = setup(
      fakeClient({
        my_appointments: {
          data: [
            {
              id: "a1",
              starts_at: "2030-01-08T10:00:00Z",
              ends_at: "2030-01-08T10:30:00Z",
              status: "confirmed",
              deposit_cents: 600,
              price_cents: 2000,
              service_name: "Κούρεμα",
              stylist_name: "Μαρία",
              attendance_confirmed_at: "2030-01-07T09:00:00Z",
            },
          ],
          error: null,
        },
      }),
    );
    const [appointment] = await gateway.appointments();
    expect(appointment.start).toEqual(new Date("2030-01-08T10:00:00Z"));
    expect(appointment.serviceName).toBe("Κούρεμα");
    expect(appointment.depositCents).toBe(600);
    expect(appointment.attendanceConfirmedAt).toEqual(new Date("2030-01-07T09:00:00Z"));
  });

  it("a refused cancel returns false", async () => {
    const gateway = setup(
      fakeClient({ cancel_my_appointment: { data: null, error: { code: "KP013", message: "cannot cancel" } } }),
    );
    expect(await gateway.cancel("a1")).toBe(false);
  });

  it("a refused attendance confirmation returns false", async () => {
    const gateway = setup(
      fakeClient({ confirm_my_attendance: { data: null, error: { code: "KP014", message: "cannot confirm attendance" } } }),
    );
    expect(await gateway.confirmAttendance("a1")).toBe(false);
  });
});
