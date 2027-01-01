import { Injectable } from '@angular/core';

import { MsalService } from '@azure/msal-angular';

import {
  AccountInfo,
  InteractionRequiredAuthError
} from '@azure/msal-browser';

import { firstValueFrom } from 'rxjs';

import { loginRequest } from './auth-config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private msalService: MsalService
  ) {}

  // Login using Microsoft Entra ID
  async login(): Promise<void> {

    const result = await firstValueFrom(
      this.msalService.loginPopup(loginRequest)
    );

    if (result.account) {
      this.msalService.instance.setActiveAccount(
        result.account
      );
    }
  }

  // Get logged-in account
  getAccount(): AccountInfo | null {

    let account =
      this.msalService.instance.getActiveAccount();

    if (!account) {
      const accounts =
        this.msalService.instance.getAllAccounts();

      account = accounts.length > 0
        ? accounts[0]
        : null;

      if (account) {
        this.msalService.instance.setActiveAccount(account);
      }
    }

    return account;
  }

  // Get access token for .NET API
  async getApiAccessToken(): Promise<string> {

    const account = this.getAccount();

    if (!account) {
      throw new Error('Please login first.');
    }

    try {

      const result = await firstValueFrom(
        this.msalService.acquireTokenSilent({
          ...loginRequest,
          account
        })
      );

      return result.accessToken;

    } catch (error) {

      if (error instanceof InteractionRequiredAuthError) {

        const result = await firstValueFrom(
          this.msalService.acquireTokenPopup({
            ...loginRequest,
            account
          })
        );

        return result.accessToken;
      }

      throw error;
    }
  }

  // Logout
  async logout(): Promise<void> {

    await this.msalService.logoutPopup({
      postLogoutRedirectUri: 'http://localhost:4200'
    });
  }

  isLoggedIn(): boolean {
    return this.getAccount() !== null;
  }
}