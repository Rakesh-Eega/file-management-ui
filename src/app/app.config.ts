import {
  ApplicationConfig,
  APP_INITIALIZER,
  importProvidersFrom
} from '@angular/core';

import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi
} from '@angular/common/http';

import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

import {
  MsalModule,
  MsalInterceptor
} from '@azure/msal-angular';

import {
  PublicClientApplication
} from '@azure/msal-browser';

import {
  msalConfig,
  msalGuardConfig,
  msalInterceptorConfig
} from './core/auth/auth-config';

const msalInstance =
  new PublicClientApplication(msalConfig);

function initializeMsal(): () => Promise<void> {
  return () => msalInstance.initialize();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),

    provideHttpClient(withInterceptorsFromDi()),

    {
      provide: APP_INITIALIZER,
      useFactory: initializeMsal,
      multi: true
    },

    importProvidersFrom(
      MsalModule.forRoot(
        msalInstance,
        msalGuardConfig,
        msalInterceptorConfig
      )
    ),

    {
      provide: HTTP_INTERCEPTORS,
      useClass: MsalInterceptor,
      multi: true
    }
  ]
};
