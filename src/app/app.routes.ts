import { Routes } from '@angular/router';
import { UploadComponent } from './features/upload/upload.component';
import { LoginComponent } from './features/login/login.component';

export const routes: Routes = [
  {
    path: 'upload',
    component: UploadComponent
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path:'login',
    component:LoginComponent
  }
];