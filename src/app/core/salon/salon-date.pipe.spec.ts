import { registerLocaleData } from "@angular/common";
import localeGreek from "@angular/common/locales/el";
import { LOCALE_ID } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { SalonDatePipe } from "./salon-date.pipe";

describe("SalonDatePipe", () => {
  registerLocaleData(localeGreek);

  const pipe = (): SalonDatePipe =>
    TestBed.configureTestingModule({ providers: [SalonDatePipe, { provide: LOCALE_ID, useValue: "el" }] }).inject(
      SalonDatePipe,
    );

  it("shows Syros time in winter (08:00 UTC is 10:00)", () => {
    expect(pipe().transform(new Date("2026-11-17T08:00:00Z"), "HH:mm")).toBe("10:00");
  });

  it("shows Syros time in summer (07:00 UTC is 10:00)", () => {
    expect(pipe().transform("2026-07-01T07:00:00Z", "d/M HH:mm")).toBe("1/7 10:00");
  });

  it("gives an empty string for a missing date", () => {
    expect(pipe().transform(null, "HH:mm")).toBe("");
  });
});
