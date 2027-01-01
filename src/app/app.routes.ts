import { Routes } from '@angular/router';
import { UploadComponent } from './features/upload/upload.component';
import { LoginComponent } from './features/login/login.component';
import { MsalGuard } from '@azure/msal-angular';

export const routes: Routes = [
  {
    path: 'upload',
    component: UploadComponent
  },
  {
    path:'login',
    component:LoginComponent
  },
  {
    path: 'files',
    loadChildren: () =>
      import('./features/files/files.routes')
        .then(m => m.FILES_ROUTES),
    canActivate: [MsalGuard]
  },

  {
    path: '',
    redirectTo: 'files',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'files'
  }
];