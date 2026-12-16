import { AppointmentStatuses, HairPhotoKinds } from "./owner-gateway";
import { DemoOwnerGateway } from "./demo-owner-gateway";

describe("DemoOwnerGateway", () => {
  it("search finds a client by part of the name, ignoring case", async () => {
    const gateway = new DemoOwnerGateway();
    const found = await gateway.clients("άννα");
    expect(found.map((client) => client.id)).toEqual(["client-1"]);
  });

  it("search ignores accents: «βασω» finds «Βάσω»", async () => {
    const gateway = new DemoOwnerGateway();
    expect((await gateway.clients("ΒΑΣΩ")).map((client) => client.id)).toEqual(["client-2"]);
  });

  it("a new client gets a card, but not with a mobile that exists", async () => {
    const gateway = new DemoOwnerGateway();
    const details = { name: "Γιώτα", phone: "6911111111", email: "", allergies: "", notes: "", careTip: "" };
    const newId = await gateway.createClient(details);
    expect(newId).not.toBeNull();
    expect(await gateway.createClient(details)).toBeNull();
  });

  it("search finds a client by part of the mobile", async () => {
    const gateway = new DemoOwnerGateway();
    expect((await gateway.clients("0002")).map((client) => client.id)).toEqual(["client-2"]);
  });

  it("saving a mobile that another card has is refused, like the database", async () => {
    const gateway = new DemoOwnerGateway();
    const card = await gateway.client("client-1");
    expect(await gateway.saveClient("client-1", { ...card, phone: "690 000 0002" })).toBe(false);
  });

  it("the email is saved in lower case, so the client's sign-in finds the card", async () => {
    const gateway = new DemoOwnerGateway();
    const card = await gateway.client("client-2");
    await gateway.saveClient("client-2", { ...card, email: " Vaso@Example.com " });
    expect((await gateway.client("client-2")).email).toBe("vaso@example.com");
  });

  it("marking an appointment done changes its status", async () => {
    const gateway = new DemoOwnerGateway();
    await gateway.setAppointmentStatus("appt-1", AppointmentStatuses.DONE);
    const [appointment] = (await gateway.client("client-1")).appointments;
    expect(appointment.status).toBe(AppointmentStatuses.DONE);
  });

  it("a new photo is hidden from the client until the owner shows it", async () => {
    // Το jsdom των τεστ δεν έχει URL.createObjectURL: δίνουμε ψεύτικη διεύθυνση.
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:demo-photo");
    const gateway = new DemoOwnerGateway();
    await gateway.addHairPhoto("client-1", HairPhotoKinds.AFTER, new Blob(["jpeg"], { type: "image/jpeg" }));
    const [photo] = await gateway.hairPhotos("client-1");
    expect(photo.isVisibleToClient).toBe(false);
    await gateway.setPhotoVisible(photo.id, true);
    expect((await gateway.hairPhotos("client-1"))[0].isVisibleToClient).toBe(true);
  });
});
