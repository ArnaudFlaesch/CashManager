import { provideHttpClient, withInterceptors } from "@angular/common/http";
import {
  ApplicationConfig,
  inject,
  isDevMode,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners
} from "@angular/core";
import { provideDateFnsAdapter } from "@angular/material-date-fns-adapter";
import { MAT_DATE_LOCALE } from "@angular/material/core";
import { MAT_DIALOG_DEFAULT_OPTIONS, MatDialogConfig } from "@angular/material/dialog";
import { provideRouter } from "@angular/router";
import { provideServiceWorker, SwRegistrationOptions } from "@angular/service-worker";
import { fr } from "date-fns/locale/fr";

import { authInterceptor } from "@core/auth/auth-interceptor";
import { ThemeService } from "@core/theme/theme-service";

import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Applies the preferred theme on every page, including the login page
    provideAppInitializer(() => {
      inject(ThemeService);
    }),
    provideServiceWorker("ngsw-worker.js"),
    // Overrides the default options registered by provideServiceWorker
    {
      provide: SwRegistrationOptions,
      useValue: { enabled: !isDevMode(), registrationStrategy: "registerWhenStable:30000" }
    },
    { provide: LOCALE_ID, useValue: "fr-FR" },
    { provide: MAT_DATE_LOCALE, useValue: fr },
    // Dialogs never overflow small screens (Material sets their maximum size as an inline style)
    {
      provide: MAT_DIALOG_DEFAULT_OPTIONS,
      useValue: Object.assign(new MatDialogConfig(), {
        maxWidth: "calc(100vw - 2rem)",
        maxHeight: "calc(100dvh - 2rem)"
      })
    },
    provideRouter(routes),
    provideDateFnsAdapter(),
    provideHttpClient(withInterceptors([authInterceptor]))
  ]
};
