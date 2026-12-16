import { TestBed } from "@angular/core/testing";

import { SUPABASE } from "./supabase";
import { cleanSearch, SupabaseOwnerGateway } from "./supabase-owner-gateway";

describe("SupabaseOwnerGateway", () => {
  it("reads formulas with their zones in camelCase", async () => {
    const fakeDb = {
      from: () => ({
        select: () => ({
          eq: () => ({
            order: () =>
              Promise.resolve({
                data: [
                  {
                    id: "f-1",
                    client_id: "c-1",
                    version: 2,
                    created_at: "2026-11-30T10:00:00Z",
                    color_formula_zones: [
                      { zone: "ρίζα", shade: "7.1", grams: 40, developer_vol: 20, minutes: 35 },
                    ],
                  },
                ],
                error: null,
              }),
          }),
        }),
      }),
    };

    TestBed.configureTestingModule({
      providers: [SupabaseOwnerGateway, { provide: SUPABASE, useValue: fakeDb }],
    });
    const gateway = TestBed.inject(SupabaseOwnerGateway);

    const formulas = await gateway.formulas("c-1");
    expect(formulas).toHaveLength(1);
    expect(formulas[0].version).toBe(2);
    expect(formulas[0].zones[0].developerVol).toBe(20);
  });

  it("saveFormula sends version and zones together to save_formula, in snake_case", async () => {
    const calls: { functionName: string; args: unknown }[] = [];
    const fakeDb = {
      rpc: (functionName: string, args: unknown) => {
        calls.push({ functionName, args });
        return Promise.resolve({ data: 3, error: null });
      },
    };

    TestBed.configureTestingModule({
      providers: [SupabaseOwnerGateway, { provide: SUPABASE, useValue: fakeDb }],
    });
    const gateway = TestBed.inject(SupabaseOwnerGateway);

    const isSaved = await gateway.saveFormula("c-1", [
      { zone: "ρίζα", shade: "8.1", grams: 30, developerVol: 20, minutes: 30 },
    ]);

    expect(isSaved).toBe(true);
    expect(calls).toEqual([
      {
        functionName: "save_formula",
        args: {
          p_client: "c-1",
          p_zones: [{ zone: "ρίζα", shade: "8.1", grams: 30, developer_vol: 20, minutes: 30 }],
        },
      },
    ]);
  });

  it("cleanSearch removes the characters that would break the filter", () => {
    expect(cleanSearch("Άννα, (69%)")).toBe("Άννα   69");
  });

  it("hairPhotos attaches signed URLs from hair-photos bucket", async () => {
    const fakeDb = {
      from: () => ({
        select: () => ({
          eq: () => ({
            order: () =>
              Promise.resolve({
                data: [
                  {
                    id: "p-1",
                    client_id: "c-1",
                    appointment_id: null,
                    kind: "after",
                    photo_path: "abc.jpg",
                    visible_to_client: true,
                    created_at: "2026-11-30T10:00:00Z",
                  },
                ],
                error: null,
              }),
          }),
        }),
      }),
      storage: {
        from: () => ({
          createSignedUrl: () => Promise.resolve({ data: { signedUrl: "https://signed/abc.jpg" } }),
        }),
      },
    };

    TestBed.configureTestingModule({
      providers: [SupabaseOwnerGateway, { provide: SUPABASE, useValue: fakeDb }],
    });
    const gateway = TestBed.inject(SupabaseOwnerGateway);

    const photos = await gateway.hairPhotos("c-1");
    expect(photos[0].url).toBe("https://signed/abc.jpg");
  });
});
