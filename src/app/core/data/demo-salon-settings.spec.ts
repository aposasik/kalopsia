import { DemoSalonGateway } from "./demo-salon";
import { DemoSalonSettingsGateway } from "./demo-salon-settings";

describe("DemoSalonSettingsGateway", () => {
  it("a hidden service disappears from booking, like with the real database", async () => {
    const settings = new DemoSalonSettingsGateway();
    const booking = new DemoSalonGateway();
    const { services } = await settings.load();
    await settings.saveService({ ...services[0], isActive: false });
    const salon = await booking.loadSalon();
    expect(salon.services.map((service) => service.id)).not.toContain(services[0].id);
    await settings.saveService({ ...services[0], isActive: true });
  });

  it("refuses closing before opening", async () => {
    const settings = new DemoSalonSettingsGateway();
    expect(await settings.saveHours([{ weekday: 1, open: "18:00", close: "10:00" }])).toBe(false);
  });
});
