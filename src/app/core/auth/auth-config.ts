import {
  BrowserCacheLocation,
  Configuration,
  InteractionType
} from '@azure/msal-browser';

import {
  MsalGuardConfiguration,
  MsalInterceptorConfiguration
} from '@azure/msal-angular';

import { environment } from '../../../environments/environment';

export const apiScope =
  `api://${environment.auth.apiClientId}/Files.ReadWrite`;

export const msalConfig: Configuration = {
  auth: {
    clientId: environment.auth.spaClientId,
    authority: `https://login.microsoftonline.com/${environment.auth.tenantId}`,
    redirectUri: 'http://localhost:4200',
    postLogoutRedirectUri: 'http://localhost:4200'
  },
  cache: {
    cacheLocation: BrowserCacheLocation.SessionStorage
  }
};

export const loginRequest = {
  scopes: [apiScope]
};

// Explicit type prevents enum widening
export const msalGuardConfig: MsalGuardConfiguration = {
  interactionType: InteractionType.Popup,
  authRequest: loginRequest
};

export const msalInterceptorConfig: MsalInterceptorConfiguration = {
  interactionType: InteractionType.Popup,
  protectedResourceMap: new Map([
    [
      `${environment.apiBaseUrl}/*`,
      [apiScope]
    ]
  ])
};