import { Component } from "@angular/core";
import { IonApp } from "@ionic/angular/ion-app";
import { IonRouterOutlet } from "@ionic/angular/ion-router-outlet";

/**
 * Η ρίζα της εφαρμογής: μόνο ο χώρος όπου ο router του Ionic δείχνει τις σελίδες.
 */
@Component({
  selector: "app-root",
  templateUrl: "app.component.html",
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
}
