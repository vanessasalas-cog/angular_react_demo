import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'trials',
    loadComponent: () => import('./features/trials/trial-list/trial-list.component').then(m => m.TrialListComponent)
  },
  {
    path: 'trials/:id',
    loadComponent: () => import('./features/trials/trial-detail/trial-detail.component').then(m => m.TrialDetailComponent)
  },
  {
    path: 'participants',
    loadComponent: () => import('./features/participants/participant-list.component').then(m => m.ParticipantListComponent)
  },
  {
    path: 'reports',
    loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent)
  }
];
