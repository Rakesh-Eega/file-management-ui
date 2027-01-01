import { ApplicationConfig, importProvidersFrom,APP_INITIALIZER } from '@angular/core';
import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi
} from '@angular/common/http';

import {
  MsalModule,
  MsalInterceptor,
  MsalGuard,
  MsalService,
  MSAL_INSTANCE,
  MSAL_GUARD_CONFIG,
  MSAL_INTERCEPTOR_CONFIG,
  MsalGuardConfiguration,
  MsalInterceptorConfiguration
} from '@azure/msal-angular';

import {
  PublicClientApplication,
  InteractionType,
  BrowserCacheLocation,
  IPublicClientApplication
} from '@azure/msal-browser';





import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { provideRouter } from '@angular/router';
const apiScope =
  `api://${environment.auth.apiClientId}/Files.ReadWrite`;

const protectedResourceMap = new Map<string, Array<string>>();

protectedResourceMap.set(
  environment.apiBaseUrl,
  [apiScope]
);

export function MSALInstanceFactory(): IPublicClientApplication {
  return new PublicClientApplication({
    auth: {
      clientId: environment.auth.spaClientId,
      authority: `https://login.microsoftonline.com/${environment.auth.tenantId}`,
      redirectUri: 'http://localhost:4200',
      postLogoutRedirectUri: 'http://localhost:4200'
    },
    cache: {
      cacheLocation: BrowserCacheLocation.SessionStorage
    }
  });
}

export function MSALInterceptorConfigFactory():
  MsalInterceptorConfiguration {

  return {
    interactionType: InteractionType.Popup,
    protectedResourceMap
  };
}

export function MSALInitializerFactory(
  instance: IPublicClientApplication
) {
  return () => instance.initialize();
}
export function MSALGuardConfigFactory():
  MsalGuardConfiguration {

  return {
    interactionType: InteractionType.Popup,
    authRequest: {
      scopes: [apiScope]
    }
  };
}

export const appConfig: ApplicationConfig = {

  providers: [
  provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),

    importProvidersFrom(
      MsalModule.forRoot(
        MSALInstanceFactory(),
        MSALGuardConfigFactory(),
        MSALInterceptorConfigFactory()
      )
    ),

    {
      provide: HTTP_INTERCEPTORS,
      useClass: MsalInterceptor,
      multi: true
    },
    {
  provide: APP_INITIALIZER,
  useFactory: MSALInitializerFactory,
  deps: [MSAL_INSTANCE],
  multi: true
}


  ]

};