import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from
  '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [NgIf],

  template: `
    <div class="login-container">

      <h2>Azure File Management</h2>

      <button
        (click)="login()"
        [disabled]="loading">

        {{ loading ? 'Signing in...' : 'Login with Microsoft' }}

      </button>

      <p *ngIf="errorMessage">{{ errorMessage }}</p>

    </div>
  `
})
export class LoginComponent {

  loading = false;

  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async login(): Promise<void> {

    this.loading = true;
    this.errorMessage = '';

    try {

      await this.authService.login();

      console.log('Login successful');

      await this.router.navigate(['/upload']);

    } catch (error) {

      console.error(error);

      this.errorMessage = 'Microsoft login failed.';

    } finally {

      this.loading = false;
    }
  }
}
