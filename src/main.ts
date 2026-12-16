import { bootstrapApplication } from "@angular/platform-browser";
import {
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
} from "@angular/router";
import { IonicRouteStrategy } from "@ionic/angular/ionic-route-strategy";
import { provideIonicAngular } from "@ionic/angular/provide";
import { inject, isDevMode, LOCALE_ID, provideAppInitializer } from "@angular/core";
import { registerLocaleData } from "@angular/common";
import localeGreek from "@angular/common/locales/el";
import { DeepLinkService } from "./app/core/navigation/deep-link.service";
import { ClientPagesPreloading } from "./app/core/navigation/client-pages-preloading";
import { provideHttpClient } from "@angular/common/http";
import { provideTransloco } from "@jsverse/transloco";
import { TranslocoHttpLoader } from "./app/core/i18n/transloco-loader";

import { routes } from "./app/app.routes";
import { AppComponent } from "./app/app.component";

import { DemoSalonGateway } from "./app/core/data/demo-salon";
import { SalonGateway } from "./app/core/data/salon-gateway";
import { provideSupabase } from "./app/core/data/supabase";
import { SupabaseSalonGateway } from "./app/core/data/supabase-salon";
import { environment } from "./environments/environment";
import { RequestGateway } from "./app/core/data/request-gateway";
import { DemoRequestGateway } from "./app/core/data/demo-requests";
import { SupabaseRequestGateway } from "./app/core/data/supabase-requests";
import { CapacitorPhotoSource, PhotoSource } from "./app/shared/photo/photo-source";
import { AuthGateway } from "./app/core/data/auth-gateway";
import { DemoAuthGateway } from "./app/core/data/demo-auth";
import { SupabaseAuthGateway } from "./app/core/data/supabase-auth";
import { OwnerRequestsGateway } from "./app/core/data/owner-requests";
import { DemoOwnerRequestsGateway } from "./app/core/data/demo-owner-requests";
import { SupabaseOwnerRequestsGateway } from "./app/core/data/supabase-owner-requests";
import { DemoOwnerGateway } from "./app/core/data/demo-owner-gateway";
import { OwnerGateway } from "./app/core/data/owner-gateway";
import { SupabaseOwnerGateway } from "./app/core/data/supabase-owner-gateway";
import { ClientGateway } from "./app/core/data/client-gateway";
import { DemoClientGateway } from "./app/core/data/demo-client-gateway";
import { SupabaseClientGateway } from "./app/core/data/supabase-client-gateway";
import { SalonSettingsGateway } from "./app/core/data/salon-settings-gateway";
import { DemoSalonSettingsGateway } from "./app/core/data/demo-salon-settings";
import { SupabaseSalonSettingsGateway } from "./app/core/data/supabase-salon-settings";

// Με URL στο environment η εφαρμογή μιλά με τη βάση. Χωρίς, τρέχει το demo
const dataProviders = environment.supabaseUrl
  ? [
    provideSupabase(),
    { provide: SalonGateway, useClass: SupabaseSalonGateway },
    { provide: RequestGateway, useClass: SupabaseRequestGateway },
    { provide: AuthGateway, useClass: SupabaseAuthGateway },
    { provide: OwnerRequestsGateway, useClass: SupabaseOwnerRequestsGateway },
    { provide: OwnerGateway, useClass: SupabaseOwnerGateway },
    { provide: ClientGateway, useClass: SupabaseClientGateway },
    { provide: SalonSettingsGateway, useClass: SupabaseSalonSettingsGateway },
  ]
  : [
    { provide: SalonGateway, useClass: DemoSalonGateway },
    { provide: RequestGateway, useClass: DemoRequestGateway },
    { provide: AuthGateway, useClass: DemoAuthGateway },
    { provide: OwnerRequestsGateway, useClass: DemoOwnerRequestsGateway },
    { provide: OwnerGateway, useClass: DemoOwnerGateway },
    { provide: ClientGateway, useClass: DemoClientGateway },
    { provide: SalonSettingsGateway, useClass: DemoSalonSettingsGateway },
  ];

// Ημερομηνίες στα ελληνικά στο date pipe: «Παρ 11/12» αντί για «Fri 11/12».
registerLocaleData(localeGreek);

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(ClientPagesPreloading), withComponentInputBinding()),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: "el" },
    provideAppInitializer(() => inject(DeepLinkService).init()),
    ...dataProviders,
    { provide: PhotoSource, useClass: CapacitorPhotoSource },
    provideTransloco({
      config: {
        availableLangs: ["el", "en"],
        defaultLang: "el",
        fallbackLang: "el",
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
  ],
});
