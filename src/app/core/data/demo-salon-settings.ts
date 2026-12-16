import { Injectable } from "@angular/core";

import { demoSalonState } from "./demo-salon";
import { OpeningHours } from "./salon-gateway";
import { SalonSettings, SalonSettingsGateway, ServiceSettings, StylistSettings } from "./salon-settings-gateway";

/**
 * Demo: αλλάζει την κοινή demoSalonState, που διαβάζει και η κράτηση.
 */
@Injectable()
export class DemoSalonSettingsGateway extends SalonSettingsGateway {
  /**
   * Δίνει αντίγραφο, ώστε η σελίδα να μην αλλάζει τη «βάση» πριν πατηθεί «Αποθήκευση».
   */
  public async load(): Promise<SalonSettings> {
    return structuredClone(demoSalonState);
  }

  /**
   * Νέα υπηρεσία παίρνει τυχαίο id· υπάρχουσα αντικαθίσταται.
   */
  public async saveService(service: ServiceSettings): Promise<boolean> {
    if (!service.id) {
      demoSalonState.services = [...demoSalonState.services, { ...service, id: crypto.randomUUID() }];
      return true;
    }
    demoSalonState.services = demoSalonState.services.map((savedService) =>
      savedService.id === service.id ? { ...service } : savedService,
    );
    return true;
  }

  /**
   * Νέος κομμωτής παίρνει τυχαίο id· υπάρχων αντικαθίσταται.
   */
  public async saveStylist(stylist: StylistSettings): Promise<boolean> {
    if (!stylist.id) {
      demoSalonState.stylists = [...demoSalonState.stylists, { ...stylist, id: crypto.randomUUID() }];
      return true;
    }
    demoSalonState.stylists = demoSalonState.stylists.map((savedStylist) =>
      savedStylist.id === stylist.id ? { ...stylist } : savedStylist,
    );
    return true;
  }

  /**
   * Αρνείται κλείσιμο πριν το άνοιγμα, όπως ο έλεγχος της βάσης.
   */
  public async saveHours(hours: OpeningHours[]): Promise<boolean> {
    if (hours.some((openDay) => openDay.close <= openDay.open)) {
      return false;
    }
    demoSalonState.hours = hours.map((openDay) => ({ ...openDay }));
    return true;
  }
}
