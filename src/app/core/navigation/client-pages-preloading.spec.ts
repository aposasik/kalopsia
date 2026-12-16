import { firstValueFrom, Observable, of } from "rxjs";

import { routes } from "../../app.routes";
import { ClientPagesPreloading } from "./client-pages-preloading";

describe("ClientPagesPreloading", () => {
  const strategy = new ClientPagesPreloading();
  const loaded = (): Observable<string> => of("loaded");

  it("preloads a client page", async () => {
    expect(await firstValueFrom(strategy.preload({ path: "booking" }, loaded))).toBe("loaded");
  });

  it("skips a page marked preload: false", async () => {
    expect(await firstValueFrom(strategy.preload({ path: "owner", data: { preload: false } }, loaded))).toBeNull();
  });

  it("the owner pages and the owner login are marked preload: false in app.routes", () => {
    const ownerRoutes = routes.filter((route) => route.path?.startsWith("owner"));
    expect(ownerRoutes.length).toBe(2);
    expect(ownerRoutes.every((route) => route.data?.["preload"] === false)).toBe(true);
  });

  it("preloads nothing when the phone saves data", async () => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
    expect(await firstValueFrom(strategy.preload({ path: "booking" }, loaded))).toBeNull();
    Object.defineProperty(navigator, "connection", { value: undefined, configurable: true });
  });
});
